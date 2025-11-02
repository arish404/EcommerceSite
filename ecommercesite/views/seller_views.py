from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from ecommercesite.serializer import SellerProfileSerializer, AddressSerializer
from rest_framework import status
from ecommercesite.models import Product, Order, OrderItem, SellerProfile, Address
from django.db.models import Sum, Count
from ecommercesite.cache_utils import cache_result, invalidate_dashboard_cache, invalidate_order_cache

@api_view(['GET'])
@permission_classes([IsAuthenticated])
@cache_result('user_profile', 'seller_profile')
def show_seller_profile(request):
    user = request.user

    if user.user_type != 'seller':
        return Response({"error": "Only sellers have seller profiles."}, status=403)

    try:
        seller_profile = user.seller_profile
        serializer = SellerProfileSerializer(seller_profile)
        return Response(serializer.data, status=200)
    except SellerProfile.DoesNotExist:
        return Response({"error": "Seller profile not found."}, status=404)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_seller_profile(request):
    user = request.user

    if user.user_type != 'seller':
        return Response({"error": "Only sellers can create a seller profile."}, status=403)

    if hasattr(user, 'seller_profile'):
        return Response({"error": "Seller profile already exists."}, status=400)

    serializer = SellerProfileSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(user=user)
        # Invalidate profile cache
        invalidate_dashboard_cache(user.id)
        return Response({"message": "Seller profile created successfully"}, status=201)
    return Response(serializer.errors, status=400)


@api_view(['PATCH', 'PUT'])
@permission_classes([IsAuthenticated])
def update_seller_profile(request):
    user = request.user
    if user.user_type != 'seller':
        return Response({"error": "Only sellers can update their profile."}, status=403)
    try:
        seller_profile = user.seller_profile
    except SellerProfile.DoesNotExist:
        return Response({"error": "Seller profile not found."}, status=404)
    serializer = SellerProfileSerializer(seller_profile, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        # Invalidate profile cache
        invalidate_dashboard_cache(user.id)
        return Response(serializer.data, status=200)
    return Response(serializer.errors, status=400)

# --- Customer Address Views ---

@api_view(['GET'])
@permission_classes([IsAuthenticated])
@cache_result('user_profile', 'customer_addresses')
def get_address(request):
    user = request.user
    if user.user_type != 'customer':
        return Response({"error": "Only customers have addresses."}, status=403)
    addresses = user.addresses.all()
    if not addresses.exists():
        return Response({"detail": "No address found."}, status=404)
    serializer = AddressSerializer(addresses, many=True)
    return Response(serializer.data, status=200)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_address(request):
    user = request.user
    if user.user_type != 'customer':
        return Response({"error": "Only customers can create addresses."}, status=403)
    serializer = AddressSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(user=user)
        # Invalidate address cache
        invalidate_dashboard_cache(user.id)
        return Response(serializer.data, status=201)
    return Response(serializer.errors, status=400)

@api_view(['PATCH', 'PUT'])
@permission_classes([IsAuthenticated])
def update_address(request, address_id):
    user = request.user
    if user.user_type != 'customer':
        return Response({"error": "Only customers can update addresses."}, status=403)
    try:
        address = user.addresses.get(id=address_id)
    except Address.DoesNotExist:
        return Response({"error": "Address not found."}, status=404)
    serializer = AddressSerializer(address, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        # Invalidate address cache
        invalidate_dashboard_cache(user.id)
        return Response(serializer.data, status=200)
    return Response(serializer.errors, status=400)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
@cache_result('dashboard', 'seller_dashboard')
def get_seller_dashboard(request):
    """Get seller dashboard statistics"""
    user = request.user
    
    if user.user_type != 'seller':
        return Response({"error": "Only sellers can access seller dashboard."}, status=403)
    
    # Get seller statistics with optimized queries
    total_products = Product.objects.filter(seller=user).count()
    total_orders = Order.objects.filter(items__product_variant__product__seller=user).distinct().count()
    
    # Total revenue from paid orders
    total_revenue = Order.objects.filter(
        items__product_variant__product__seller=user,
        payment_status='paid'
    ).distinct().aggregate(
        total=Sum('total_price')
    )['total'] or 0
    
    # Recent orders (last 5) with prefetch
    recent_orders = Order.objects.filter(
        items__product_variant__product__seller=user
    ).distinct().select_related('customer').prefetch_related('items__product_variant').order_by('-created_at')[:5]
    
    recent_orders_data = []
    for order in recent_orders:
        # Calculate seller's portion of this order
        seller_items = order.items.filter(product_variant__product__seller=user)
        seller_total = sum(item.product_variant.price * item.quantity for item in seller_items)
        
        recent_orders_data.append({
            'id': order.id,
            'customer_name': order.customer.username,
            'total_price': seller_total,
            'status': order.status,
            'payment_status': order.payment_status,
            'created_at': order.created_at,
            'item_count': seller_items.count()
        })
    
    # Products with low stock (less than 10 items) with prefetch
    low_stock_products = []
    products = Product.objects.filter(seller=user).prefetch_related('variants')
    for product in products:
        for variant in product.variants.all():
            if variant.stock < 10:
                low_stock_products.append({
                    'product_name': product.name,
                    'variant': f"{variant.size} / {variant.color}",
                    'stock': variant.stock
                })
    
    dashboard_data = {
        'total_products': total_products,
        'total_orders': total_orders,
        'total_revenue': total_revenue,
        'recent_orders': recent_orders_data,
        'low_stock_products': low_stock_products[:5]  # Top 5 low stock items
    }
    
    return Response(dashboard_data, status=200)


