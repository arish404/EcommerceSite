# Stripe Payment Integration Setup

This guide will help you set up Stripe payment integration for your ecommerce site.

## Prerequisites

1. Create a Stripe account at https://stripe.com
2. Get your API keys from the Stripe Dashboard

## Configuration Steps

### 1. Get Your Stripe API Keys

1. Log in to your Stripe Dashboard
2. Go to Developers > API keys
3. Copy your **Publishable key** and **Secret key**
4. For webhooks, go to Developers > Webhooks and create a new endpoint

### 2. Update Django Settings

Edit `ecommerce/ecommerce/settings.py` and replace the placeholder keys:

```python
# Stripe Configuration
STRIPE_PUBLISHABLE_KEY = 'pk_test_your_actual_publishable_key_here'
STRIPE_SECRET_KEY = 'sk_test_your_actual_secret_key_here'
STRIPE_WEBHOOK_SECRET = 'whsec_your_webhook_secret_here'
```

### 3. Update Frontend Configuration

Edit `ecommerce/frontend/src/checkout/Checkout.jsx` and replace the placeholder key:

```javascript
const stripePromise = loadStripe('pk_test_your_actual_publishable_key_here');
```

### 4. Test Card Numbers

Use these test card numbers for testing:

- **Successful Payment**: 4242 4242 4242 4242
- **Declined Payment**: 4000 0000 0000 0002
- **Requires Authentication**: 4000 0025 0000 3155

### 5. Webhook Setup (Optional)

For production, set up webhooks to handle payment events:

1. In Stripe Dashboard, go to Developers > Webhooks
2. Add endpoint: `https://yourdomain.com/payment/webhook/`
3. Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
4. Copy the webhook secret to your settings

## Testing

1. Start your Django server: `python manage.py runserver`
2. Start your React frontend: `npm run dev`
3. Add items to cart
4. Go to checkout page
5. Use test card numbers to complete payment

## Security Notes

- Never commit real API keys to version control
- Use environment variables for production
- Always use test keys for development
- Implement proper error handling and validation

## Troubleshooting

- Check browser console for JavaScript errors
- Check Django server logs for backend errors
- Verify API keys are correct
- Ensure CORS is properly configured
- Check that all required packages are installed
