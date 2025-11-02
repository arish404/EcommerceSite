from django.contrib.auth.models import AbstractUser
from django.db import models
from django.contrib.auth import get_user_model

# Simplified User model
class User(AbstractUser):
    email = models.EmailField(unique=True)
    profile_picture = models.ImageField(upload_to='profiles/', blank=True, null=True)
    user_type = models.CharField(max_length=10, choices=[('customer', 'Customer'), ('seller', 'Seller')], default='customer')

    REQUIRED_FIELDS = ['email']
    USERNAME_FIELD = 'username'  # Can switch to 'email' if desired

    def __str__(self):
        return self.username


# Address model (for shipping)
class Address(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='addresses')
    full_name = models.CharField(max_length=100)
    phone_number = models.CharField(max_length=15)
    address_line1 = models.CharField(max_length=255)
    address_line2 = models.CharField(max_length=255, blank=True, null=True)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=20)
    country = models.CharField(max_length=100)
    is_default = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.full_name} - {self.city}"


# Product and Variants
class Product(models.Model):
    T_SHIRT_TYPES = [
        ('basic', 'Basic T-Shirt'),
        ('polo', 'Polo Shirt'),
        ('v-neck', 'V-Neck T-Shirt'),
        ('crew-neck', 'Crew Neck T-Shirt'),
        ('tank-top', 'Tank Top'),
        ('long-sleeve', 'Long Sleeve T-Shirt'),
        ('graphic', 'Graphic T-Shirt'),
        ('sports', 'Sports T-Shirt'),
    ]
    
    MATERIAL_CHOICES = [
        ('cotton', '100% Cotton'),
        ('cotton-blend', 'Cotton Blend'),
        ('polyester', 'Polyester'),
        ('tri-blend', 'Tri-Blend'),
        ('organic-cotton', 'Organic Cotton'),
    ]
    
    CATEGORY_CHOICES = [
        ('casual', 'Casual'),
        ('formal', 'Formal'),
        ('sports', 'Sports'),
        ('graphic', 'Graphic'),
        ('vintage', 'Vintage'),
        ('premium', 'Premium'),
        ('basic', 'Basic'),
        ('trendy', 'Trendy'),
    ]
    
    name = models.CharField(max_length=100)
    description = models.TextField()
    t_shirt_type = models.CharField(max_length=50, choices=T_SHIRT_TYPES, default='basic')
    material = models.CharField(max_length=50, choices=MATERIAL_CHOICES, default='cotton')
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='casual')
    brand = models.CharField(max_length=100, blank=True, null=True)
    short_description = models.CharField(max_length=255, blank=True, null=True)
    tags = models.CharField(max_length=200, blank=True, null=True, help_text="Comma-separated tags")
    image = models.ImageField(upload_to='product_images/', null=True, blank=True)
    seller = models.ForeignKey(User, on_delete=models.CASCADE, related_name="products")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class ProductVariant(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="variants")
    size = models.CharField(max_length=10)  # S, M, L, XL
    color = models.CharField(max_length=30)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    stock = models.PositiveIntegerField()
    image = models.ImageField(upload_to='product_images/', null=True, blank=True)

    def __str__(self):
        return f"{self.product.name} - {self.size} / {self.color}"


# Optional SellerProfile (simplified)
class SellerProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='seller_profile')
    company_name = models.CharField(max_length=100)
    address = models.TextField(blank=True, null=True)
    balance = models.DecimalField(max_digits=10, decimal_places=2, default=0) 

    def __str__(self):
        return f"{self.company_name} ({self.user.username})"


# Cart system
class Cart(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='cart')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Cart of {self.user.username}"


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    variant = models.ForeignKey(ProductVariant, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)

    def subtotal(self):
        return self.quantity * self.variant.price

    def __str__(self):
        return f"{self.variant.product.name} ({self.variant.size}/{self.variant.color}) x {self.quantity}"


# Orders
class Order(models.Model):
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="orders")
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=[
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ], default='pending')
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    payment_status = models.CharField(max_length=20, choices=[
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('failed', 'Failed')
    ], default='pending')

    def __str__(self):
        return f"Order #{self.id} by {self.customer}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product_variant = models.ForeignKey(ProductVariant, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField()

    def __str__(self):
        return f"{self.product_variant} x {self.quantity}"
