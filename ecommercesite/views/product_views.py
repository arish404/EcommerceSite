from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from ecommercesite.serializer import ProductSerializer, ProductVariantSerializer
from ecommercesite.models import Product
from rest_framework import status
from ecommercesite.cache_utils import cache_result, invalidate_product_cache
from django.db.models import Q

@api_view(['GET'])
@cache_result('products', 'products')
def list_products(request):
    products = Product.objects.filter(is_active=True).prefetch_related('variants')
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
@cache_result('products', 'seller_products')
def get_seller_products(request):
    """Get products for the authenticated seller"""
    products = Product.objects.filter(seller=request.user).prefetch_related('variants')
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_product(request):
    data = request.data.copy()  # Make it mutable
    data['seller'] = request.user.id  # Set seller manually from the token

    serializer = ProductSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        # Invalidate product cache after adding new product
        invalidate_product_cache()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_variant(request):
    serializer = ProductVariantSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        # Invalidate product cache after adding new variant
        invalidate_product_cache()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def shop_products(request):
    """
    Shop endpoint with filtering by brand and category
    Supports query parameters: ?category=casual&brand=nike
    """
    # Get query parameters
    category = request.GET.get('category', None)
    brand = request.GET.get('brand', None)
    
    # Start with active products
    products = Product.objects.filter(is_active=True).prefetch_related('variants')
    
    # Apply filters
    if category and category != 'all':
        products = products.filter(category=category)
    
    if brand and brand != 'all':
        products = products.filter(brand__icontains=brand)
    
    # Order by creation date (newest first)
    products = products.order_by('-created_at')
    
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def get_shop_filters(request):
    """
    Get available categories and brands for shop filters
    """
    # Get unique categories from active products
    categories = Product.objects.filter(is_active=True).values_list('category', flat=True).distinct()
    categories = [cat for cat in categories if cat]  # Remove None values
    
    # Get unique brands from active products
    brands = Product.objects.filter(is_active=True).exclude(brand__isnull=True).exclude(brand='').values_list('brand', flat=True).distinct()
    brands = [brand for brand in brands if brand]  # Remove None/empty values
    
    return Response({
        'categories': categories,
        'brands': brands
    })