from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from ecommercesite.models import User, Address, Order, Cart, CartItem
from ecommercesite.serializer import AddressSerializer
from django.db.models import Sum, Count

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_customer_profile(request):
    """Get customer profile information"""
    user = request.user
    
    if user.user_type != 'customer':
        return Response({"error": "Only customers can access customer profile."}, status=403)
    
    # Get customer data
    customer_data = {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'user_type': user.user_type,
        'profile_picture': user.profile_picture.url if user.profile_picture else None,
        'date_joined': user.date_joined,
    }
    
    return Response(customer_data, status=200)

@api_view(['PATCH', 'PUT'])
@permission_classes([IsAuthenticated])
def update_customer_profile(request):
    """Update customer profile information"""
    user = request.user
    
    if user.user_type != 'customer':
        return Response({"error": "Only customers can update their profile."}, status=403)
    
    # Fields that customers can update
    allowed_fields = ['email']
    update_data = {k: v for k, v in request.data.items() if k in allowed_fields}
    
    if not update_data:
        return Response({"error": "No valid fields to update."}, status=400)
    
    # Check if email is being changed and if it's already taken
    if 'email' in update_data and update_data['email'] != user.email:
        if User.objects.filter(email=update_data['email']).exclude(id=user.id).exists():
            return Response({"error": "Email already exists."}, status=400)
    
    for field, value in update_data.items():
        setattr(user, field, value)
    
    user.save()
    
    return Response({
        'message': 'Profile updated successfully',
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'user_type': user.user_type,
        }
    }, status=200)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_customer_dashboard(request):
    """Get customer dashboard statistics"""
    user = request.user
    
    if user.user_type != 'customer':
        return Response({"error": "Only customers can access customer dashboard."}, status=403)
    
    # Get customer statistics
    total_orders = Order.objects.filter(customer=user).count()
    total_spent = Order.objects.filter(customer=user, payment_status='paid').aggregate(
        total=Sum('total_price')
    )['total'] or 0
    
    # Recent orders (last 5)
    recent_orders = Order.objects.filter(customer=user).order_by('-created_at')[:5]
    recent_orders_data = []
    for order in recent_orders:
        recent_orders_data.append({
            'id': order.id,
            'total_price': order.total_price,
            'status': order.status,
            'payment_status': order.payment_status,
            'created_at': order.created_at,
            'item_count': order.items.count()
        })
    
    # Cart items count
    try:
        cart = user.cart
        cart_items_count = cart.items.count()
        cart_total = sum(item.subtotal() for item in cart.items.all())
    except:
        cart_items_count = 0
        cart_total = 0
    
    # Address count
    address_count = user.addresses.count()
    
    dashboard_data = {
        'total_orders': total_orders,
        'total_spent': total_spent,
        'cart_items_count': cart_items_count,
        'cart_total': cart_total,
        'address_count': address_count,
        'recent_orders': recent_orders_data
    }
    
    return Response(dashboard_data, status=200)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_customer_addresses(request):
    """Get all addresses for the customer"""
    user = request.user
    
    if user.user_type != 'customer':
        return Response({"error": "Only customers can access addresses."}, status=403)
    
    addresses = user.addresses.all()
    serializer = AddressSerializer(addresses, many=True)
    return Response(serializer.data, status=200)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_customer_address(request):
    """Create a new address for the customer"""
    user = request.user
    
    if user.user_type != 'customer':
        return Response({"error": "Only customers can create addresses."}, status=403)
    
    serializer = AddressSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(user=user)
        return Response(serializer.data, status=201)
    return Response(serializer.errors, status=400)

@api_view(['PATCH', 'PUT'])
@permission_classes([IsAuthenticated])
def update_customer_address(request, address_id):
    """Update a specific address for the customer"""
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
        return Response(serializer.data, status=200)
    return Response(serializer.errors, status=400)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_customer_address(request, address_id):
    """Delete a specific address for the customer"""
    user = request.user
    
    if user.user_type != 'customer':
        return Response({"error": "Only customers can delete addresses."}, status=403)
    
    try:
        address = user.addresses.get(id=address_id)
        address.delete()
        return Response({"message": "Address deleted successfully."}, status=200)
    except Address.DoesNotExist:
        return Response({"error": "Address not found."}, status=404)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def set_default_address(request, address_id):
    """Set an address as default for the customer"""
    user = request.user
    
    if user.user_type != 'customer':
        return Response({"error": "Only customers can set default addresses."}, status=403)
    
    try:
        # First, unset all addresses as default
        user.addresses.update(is_default=False)
        
        # Then set the selected address as default
        address = user.addresses.get(id=address_id)
        address.is_default = True
        address.save()
        
        return Response({"message": "Default address set successfully."}, status=200)
    except Address.DoesNotExist:
        return Response({"error": "Address not found."}, status=404)
