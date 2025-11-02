"""
Django management command to create sample products for testing
Usage: python manage.py create_sample_products
"""

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from ecommercesite.models import Product, ProductVariant

User = get_user_model()

class Command(BaseCommand):
    help = 'Create sample products for testing'

    def handle(self, *args, **options):
        # Create a test seller if it doesn't exist
        seller, created = User.objects.get_or_create(
            username='testseller',
            defaults={
                'email': 'seller@test.com',
                'user_type': 'seller',
                'first_name': 'Test',
                'last_name': 'Seller'
            }
        )
        
        if created:
            seller.set_password('testpass123')
            seller.save()
            self.stdout.write(f'Created test seller: {seller.username}')
        else:
            self.stdout.write(f'Using existing seller: {seller.username}')

        # Sample products data
        sample_products = [
            {
                'name': 'Classic Cotton T-Shirt',
                'description': 'A comfortable and stylish basic cotton t-shirt perfect for everyday wear.',
                'category': 'casual',
                'brand': 'BasicWear',
                't_shirt_type': 'basic',
                'material': 'cotton',
                'variants': [
                    {'size': 'S', 'color': 'White', 'price': 299, 'stock': 50},
                    {'size': 'M', 'color': 'White', 'price': 299, 'stock': 50},
                    {'size': 'L', 'color': 'White', 'price': 299, 'stock': 50},
                    {'size': 'S', 'color': 'Black', 'price': 299, 'stock': 30},
                    {'size': 'M', 'color': 'Black', 'price': 299, 'stock': 30},
                ]
            },
            {
                'name': 'Sports Performance Tee',
                'description': 'High-performance athletic t-shirt with moisture-wicking technology.',
                'category': 'sports',
                'brand': 'SportMax',
                't_shirt_type': 'sports',
                'material': 'polyester',
                'variants': [
                    {'size': 'M', 'color': 'Blue', 'price': 599, 'stock': 25},
                    {'size': 'L', 'color': 'Blue', 'price': 599, 'stock': 25},
                    {'size': 'XL', 'color': 'Blue', 'price': 599, 'stock': 20},
                    {'size': 'M', 'color': 'Red', 'price': 599, 'stock': 15},
                ]
            },
            {
                'name': 'Vintage Graphic Tee',
                'description': 'Retro-inspired graphic t-shirt with vintage design elements.',
                'category': 'vintage',
                'brand': 'RetroStyle',
                't_shirt_type': 'graphic',
                'material': 'cotton-blend',
                'variants': [
                    {'size': 'S', 'color': 'Gray', 'price': 449, 'stock': 20},
                    {'size': 'M', 'color': 'Gray', 'price': 449, 'stock': 20},
                    {'size': 'L', 'color': 'Gray', 'price': 449, 'stock': 15},
                ]
            },
            {
                'name': 'Premium Polo Shirt',
                'description': 'Elegant polo shirt made from premium materials for formal occasions.',
                'category': 'formal',
                'brand': 'ElegantWear',
                't_shirt_type': 'polo',
                'material': 'cotton',
                'variants': [
                    {'size': 'M', 'color': 'Navy', 'price': 899, 'stock': 10},
                    {'size': 'L', 'color': 'Navy', 'price': 899, 'stock': 10},
                    {'size': 'XL', 'color': 'Navy', 'price': 899, 'stock': 8},
                ]
            },
            {
                'name': 'Trendy Graphic Tee',
                'description': 'Modern graphic t-shirt with contemporary design and trendy colors.',
                'category': 'trendy',
                'brand': 'TrendyBrand',
                't_shirt_type': 'graphic',
                'material': 'tri-blend',
                'variants': [
                    {'size': 'S', 'color': 'Pink', 'price': 399, 'stock': 30},
                    {'size': 'M', 'color': 'Pink', 'price': 399, 'stock': 30},
                    {'size': 'L', 'color': 'Pink', 'price': 399, 'stock': 25},
                ]
            }
        ]

        created_count = 0
        for product_data in sample_products:
            variants_data = product_data.pop('variants')
            
            # Create or get the product
            product, created = Product.objects.get_or_create(
                name=product_data['name'],
                seller=seller,
                defaults=product_data
            )
            
            if created:
                created_count += 1
                self.stdout.write(f'Created product: {product.name}')
                
                # Create variants
                for variant_data in variants_data:
                    ProductVariant.objects.create(
                        product=product,
                        **variant_data
                    )
                self.stdout.write(f'  Created {len(variants_data)} variants')
            else:
                self.stdout.write(f'Product already exists: {product.name}')

        self.stdout.write(
            self.style.SUCCESS(f'\n✅ Created {created_count} new products')
        )
        self.stdout.write(f'Total products in database: {Product.objects.count()}')
