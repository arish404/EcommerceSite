from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.http import JsonResponse

@api_view(['GET'])
def about_page(request):
    """Return about page content"""
    content = {
        "title": "About TeeStore",
        "description": "Your premier destination for high-quality t-shirts and apparel. We're passionate about bringing you the best in fashion and comfort.",
        "sections": {
            "story": {
                "title": "Our Story",
                "content": "Founded in 2024, TeeStore began as a small passion project with a simple mission: to provide high-quality, comfortable t-shirts that people love to wear. What started as a local business has grown into a trusted online platform serving customers worldwide."
            },
            "mission": {
                "title": "Our Mission", 
                "content": "We believe that everyone deserves access to quality apparel at fair prices. Our mission is to connect customers with amazing products while supporting independent sellers and creators in building their businesses."
            }
        },
        "features": [
            {
                "title": "Quality Guaranteed",
                "description": "Every product is carefully curated and quality-checked before reaching you.",
                "icon": "check"
            },
            {
                "title": "Fair Prices",
                "description": "Competitive pricing with no hidden fees or markups.",
                "icon": "dollar"
            },
            {
                "title": "Fast Shipping",
                "description": "Quick and reliable delivery to your doorstep.",
                "icon": "shipping"
            }
        ]
    }
    return Response(content)

@api_view(['GET'])
def faqs_page(request):
    """Return FAQs page content"""
    faqs = [
        {
            "id": 1,
            "question": "How do I place an order?",
            "answer": "Simply browse our products, add items to your cart, and proceed to checkout. You'll need to create an account if you don't have one already. Follow the checkout process to complete your order."
        },
        {
            "id": 2,
            "question": "What payment methods do you accept?",
            "answer": "We accept all major credit cards (Visa, MasterCard, American Express) and PayPal. All payments are processed securely through our payment partners."
        },
        {
            "id": 3,
            "question": "How long does shipping take?",
            "answer": "Standard shipping typically takes 3-5 business days within the country. Express shipping options are available for faster delivery. International shipping times vary by location."
        },
        {
            "id": 4,
            "question": "Can I return or exchange items?",
            "answer": "Yes! We offer a 30-day return policy for unused items in their original packaging. Simply contact our customer service team to initiate a return or exchange."
        },
        {
            "id": 5,
            "question": "How do I track my order?",
            "answer": "Once your order ships, you'll receive a tracking number via email. You can use this number to track your package on our website or the shipping carrier's website."
        },
        {
            "id": 6,
            "question": "Do you offer international shipping?",
            "answer": "Yes, we ship to many countries worldwide. Shipping costs and delivery times vary by destination. Check our shipping page for specific details about your country."
        },
        {
            "id": 7,
            "question": "How can I become a seller on TeeStore?",
            "answer": "To become a seller, create an account and select 'Seller' as your user type during registration. You'll need to complete your seller profile and provide business information before you can start listing products."
        },
        {
            "id": 8,
            "question": "What sizes are available?",
            "answer": "Most of our products are available in sizes S, M, L, XL, and XXL. Some items may have additional size options. Check the product page for specific size availability."
        },
        {
            "id": 9,
            "question": "How do I contact customer service?",
            "answer": "You can reach our customer service team through our Contact page, email us directly, or use the live chat feature on our website. We typically respond within 24 hours."
        },
        {
            "id": 10,
            "question": "Are your products ethically sourced?",
            "answer": "We work with suppliers who share our commitment to ethical manufacturing practices. We prioritize fair labor conditions and sustainable materials whenever possible."
        }
    ]
    
    content = {
        "title": "Frequently Asked Questions",
        "description": "Find answers to common questions about shopping, selling, and using TeeStore.",
        "faqs": faqs
    }
    return Response(content)

@api_view(['GET', 'POST'])
def contact_page(request):
    """Handle contact page requests"""
    if request.method == 'GET':
        # Return contact page content
        content = {
            "title": "Contact Us",
            "description": "We'd love to hear from you. Send us a message and we'll respond as soon as possible.",
            "contact_info": {
                "email": "support@teestore.com",
                "phone": "+1 (555) 123-4567",
                "address": "123 Commerce Street, Business District, New York, NY 10001",
                "hours": {
                    "weekdays": "9:00 AM - 6:00 PM",
                    "saturday": "10:00 AM - 4:00 PM", 
                    "sunday": "Closed"
                }
            },
            "inquiry_types": [
                {"value": "general", "label": "General Inquiry"},
                {"value": "support", "label": "Customer Support"},
                {"value": "seller", "label": "Seller Support"},
                {"value": "billing", "label": "Billing Question"},
                {"value": "partnership", "label": "Partnership"},
                {"value": "other", "label": "Other"}
            ]
        }
        return Response(content)
    
    elif request.method == 'POST':
        # Handle contact form submission
        data = request.data
        required_fields = ['name', 'email', 'subject', 'message']
        
        # Validate required fields
        for field in required_fields:
            if not data.get(field):
                return Response(
                    {"error": f"{field} is required"}, 
                    status=400
                )
        
        # In a real application, you would:
        # 1. Save the message to database
        # 2. Send email notification
        # 3. Send auto-reply to customer
        
        # For now, just return success
        return Response({
            "message": "Thank you for your message! We'll get back to you within 24 hours.",
            "submission_id": f"MSG_{request.user.id if request.user.is_authenticated else 'GUEST'}_{data.get('name', '').replace(' ', '_')}"
        }, status=201)
