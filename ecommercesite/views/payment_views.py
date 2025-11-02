import stripe
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
import json
from ..models import Cart, Order, OrderItem, ProductVariant

# Configure Stripe
stripe.api_key = settings.STRIPE_SECRET_KEY

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_payment_intent(request):
    """Create a payment intent for the cart items"""
    try:
        user = request.user
        
        # Get user's cart
        try:
            cart = Cart.objects.get(user=user)
        except Cart.DoesNotExist:
            return Response({"error": "Cart not found"}, status=404)
        
        if not cart.items.exists():
            return Response({"error": "Cart is empty"}, status=400)
        
        # Calculate total amount
        total_amount = 0
        for item in cart.items.all():
            total_amount += item.variant.price * item.quantity
        
        # Convert to cents for Stripe
        amount_in_cents = int(total_amount * 100)
        
        # Create payment intent
        intent = stripe.PaymentIntent.create(
            amount=amount_in_cents,
            currency='inr',
            metadata={
                'user_id': user.id,
                'cart_id': cart.id
            }
        )
        
        return Response({
            'client_secret': intent.client_secret,
            'amount': total_amount
        })
        
    except Exception as e:
        return Response({"error": str(e)}, status=500)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order_from_cart(request):
    """Create an order from cart items after successful payment"""
    try:
        user = request.user
        payment_intent_id = request.data.get('payment_intent_id')
        
        # Get user's cart
        try:
            cart = Cart.objects.get(user=user)
        except Cart.DoesNotExist:
            return Response({"error": "Cart not found"}, status=404)
        
        if not cart.items.exists():
            return Response({"error": "Cart is empty"}, status=400)
        
        # Calculate total amount
        total_amount = 0
        order_items = []
        
        for item in cart.items.all():
            variant = item.variant
            quantity = item.quantity
            
            # Check stock
            if variant.stock < quantity:
                return Response({"error": f"Not enough stock for {variant}"}, status=400)
            
            total_amount += variant.price * quantity
            order_items.append((variant, quantity))
        
        # Create order
        order = Order.objects.create(
            customer=user,
            total_price=total_amount,
            payment_status="paid",
            status="processing"
        )
        
        # Create order items and update stock
        for variant, quantity in order_items:
            OrderItem.objects.create(
                order=order,
                product_variant=variant,
                quantity=quantity
            )
            variant.stock -= quantity
            variant.save()
        
        # Clear the cart
        cart.items.all().delete()
        
        return Response({
            "message": "Order created successfully",
            "order_id": order.id
        }, status=201)
        
    except Exception as e:
        return Response({"error": str(e)}, status=500)

@csrf_exempt
def stripe_webhook(request):
    """Handle Stripe webhooks"""
    payload = request.body
    sig_header = request.META.get('HTTP_STRIPE_SIGNATURE')
    
    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
    except ValueError as e:
        return JsonResponse({'error': 'Invalid payload'}, status=400)
    except stripe.error.SignatureVerificationError as e:
        return JsonResponse({'error': 'Invalid signature'}, status=400)
    
    # Handle the event
    if event['type'] == 'payment_intent.succeeded':
        payment_intent = event['data']['object']
        # Handle successful payment
        print(f"Payment succeeded: {payment_intent['id']}")
    elif event['type'] == 'payment_intent.payment_failed':
        payment_intent = event['data']['object']
        # Handle failed payment
        print(f"Payment failed: {payment_intent['id']}")
    
    return JsonResponse({'status': 'success'})
