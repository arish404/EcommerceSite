from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import Product, ProductVariant, SellerProfile,User
from .models import Cart, CartItem
from .models import Order, OrderItem
from .models import Address


class CartItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.SerializerMethodField()
    variant_details = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ['id', 'variant', 'variant_details', 'quantity', 'subtotal']

    def get_subtotal(self, obj):
        return obj.subtotal()
    
    def get_variant_details(self, obj):
        variant = obj.variant
        return {
            'id': variant.id,
            'product_name': variant.product.name,
            'size': variant.size,
            'color': variant.color,
            'price': variant.price,
            'image': variant.image.url if variant.image else None
        }


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)

    class Meta:
        model = Cart
        fields = ['id', 'user', 'items']
        read_only_fields = ['user']

class SellerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = SellerProfile
        exclude = ['user'] 

class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = '__all__'


class ProductSerializer(serializers.ModelSerializer):
    variants = ProductVariantSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = '__all__'

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'user_type']

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists")
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already exists")
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)
    

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)

        # Add custom data to the response (not just the token)
        data['user_type'] = self.user.user_type
        data['username'] = self.user.username
        print("JWT Response Data:", data)
        return data

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Optional: also include user_type in token payload
        token['user_type'] = user.user_type
        token['username'] = user.username
        return token

class OrderItemSerializer(serializers.ModelSerializer):
    product_variant_name = serializers.SerializerMethodField()
    
    class Meta:
        model = OrderItem
        fields = ['product_variant', 'product_variant_name', 'quantity']
    
    def get_product_variant_name(self, obj):
        variant = obj.product_variant
        return f"{variant.product.name} - {variant.size}/{variant.color}"

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    customer_name = serializers.CharField(source='customer.username', read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'customer', 'customer_name', 'created_at', 'status', 'total_price', 'payment_status', 'items']

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        order = Order.objects.create(**validated_data)
        for item_data in items_data:
            OrderItem.objects.create(order=order, **item_data)
        return order

class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        exclude = ['user']