from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from ecommercesite.serializer import OrderSerializer
from ..models import Order, OrderItem, ProductVariant
from ecommercesite.cache_utils import cache_result, invalidate_order_cache, invalidate_product_cache

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def place_order(request):
    user = request.user
    items = request.data.get("items", [])
    
    if not items:
        return Response({"error": "No items provided"}, status=400)

    total_price = 0
    order_items = []

    for item in items:
        variant_id = item.get("variant_id")
        quantity = item.get("quantity", 1)

        try:
            variant = ProductVariant.objects.get(id=variant_id)
        except ProductVariant.DoesNotExist:
            return Response({"error": f"Variant with ID {variant_id} not found"}, status=404)

        if variant.stock < quantity:
            return Response({"error": f"Not enough stock for {variant}"}, status=400)

        total_price += variant.price * quantity
        order_items.append((variant, quantity))

    order = Order.objects.create(customer=user, total_price=total_price)

    for variant, quantity in order_items:
        OrderItem.objects.create(order=order, product_variant=variant, quantity=quantity)
        variant.stock -= quantity
        variant.save()

    # Invalidate caches after order creation
    invalidate_order_cache(user.id)
    invalidate_product_cache()
    
    return Response({"message": "Order placed successfully", "order_id": order.id}, status=201)



@api_view(['GET'])
@permission_classes([IsAuthenticated])
@cache_result('orders', 'user_orders')
def list_user_orders(request):
    orders = Order.objects.filter(customer=request.user).select_related('customer').prefetch_related('items__product_variant__product').order_by('-created_at')
    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
@cache_result('orders', 'seller_orders')
def list_seller_orders(request):
    if request.user.user_type != 'seller':
        return Response({"detail": "Only sellers can view this."}, status=403)

    orders = Order.objects.filter(items__product_variant__product__seller=request.user).distinct().select_related('customer').prefetch_related('items__product_variant__product').order_by('-created_at')
    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def simulate_payment(request, order_id):
    try:
        order = Order.objects.get(id=order_id, customer=request.user)
        order.payment_status = "paid"
        order.status = "processing"
        order.save()
        
        # Invalidate order cache after payment
        invalidate_order_cache(request.user.id)
        
        return Response({"message": "Payment simulated successfully."})
    except Order.DoesNotExist:
        return Response({"error": "Order not found."}, status=404)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_order_status(request, order_id):
    new_status = request.data.get('status')
    valid_statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

    if new_status not in valid_statuses:
        return Response({"error": "Invalid status"}, status=400)

    try:
        order = Order.objects.get(id=order_id)

        # Only allow seller of the product OR admin to update status
        if request.user.user_type == 'seller':
            owns_product = order.items.filter(product_variant__product__seller=request.user).exists()
            if not owns_product:
                return Response({"error": "Unauthorized"}, status=403)

        elif request.user.user_type != 'admin':
            return Response({"error": "Unauthorized"}, status=403)

        order.status = new_status
        order.save()
        
        # Invalidate order cache after status update
        invalidate_order_cache(order.customer.id)
        
        return Response({"message": f"Order status updated to {new_status}"})

    except Order.DoesNotExist:
        return Response({"error": "Order not found"}, status=404)
