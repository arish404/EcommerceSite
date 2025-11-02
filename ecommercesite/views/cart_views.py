from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from ecommercesite.serializer import CartItemSerializer, CartSerializer
from ecommercesite.models import Cart, CartItem, ProductVariant
from rest_framework import status

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    cart, _ = Cart.objects.get_or_create(user=request.user)
    serializer = CartSerializer(cart)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    variant_id = request.data.get('variant_id')
    quantity = int(request.data.get('quantity', 1))

    if quantity <= 0:
        return Response({"error": "Quantity must be greater than 0"}, status=400)

    try:
        variant = ProductVariant.objects.get(id=variant_id)
    except ProductVariant.DoesNotExist:
        return Response({"error": "Variant not found"}, status=404)

    # Check stock availability
    if variant.stock < quantity:
        return Response({"error": f"Only {variant.stock} items available in stock"}, status=400)

    cart, _ = Cart.objects.get_or_create(user=request.user)

    item, created = CartItem.objects.get_or_create(cart=cart, variant=variant)
    if not created:
        new_quantity = item.quantity + quantity
        if new_quantity > variant.stock:
            return Response({"error": f"Total quantity ({new_quantity}) exceeds available stock ({variant.stock})"}, status=400)
        item.quantity = new_quantity
    else:
        item.quantity = quantity
    item.save()

    return Response({"message": "Item added to cart"}, status=200)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_cart_item(request, item_id):
    try:
        item = CartItem.objects.get(id=item_id, cart__user=request.user)
        item.delete()
        return Response({"message": "Item removed"}, status=200)
    except CartItem.DoesNotExist:
        return Response({"error": "Item not found"}, status=404)

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_cart_item_quantity(request, item_id):
    quantity = request.data.get('quantity')
    
    if not quantity or quantity <= 0:
        return Response({"error": "Valid quantity is required"}, status=400)
    
    try:
        item = CartItem.objects.get(id=item_id, cart__user=request.user)
        
        # Check if new quantity exceeds stock
        if quantity > item.variant.stock:
            return Response({"error": f"Only {item.variant.stock} items available in stock"}, status=400)
        
        item.quantity = quantity
        item.save()
        
        return Response({
            "message": "Quantity updated",
            "quantity": item.quantity,
            "subtotal": item.subtotal()
        }, status=200)
        
    except CartItem.DoesNotExist:
        return Response({"error": "Item not found"}, status=404)