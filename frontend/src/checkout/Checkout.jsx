import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { useNavigate } from 'react-router-dom';
import './checkout.css';

// Replace with your Stripe publishable key
const stripePromise = loadStripe('pk_test_51OvXXXXXXXXXXXXX');

function Checkout() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [paymentIntent, setPaymentIntent] = useState(null);
  const [stripe, setStripe] = useState(null);
  const [elements, setElements] = useState(null);
  const [cardElement, setCardElement] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem('access');

  useEffect(() => {
    initializeStripe();
    fetchCart();
  }, []);

  const initializeStripe = async () => {
    const stripeInstance = await stripePromise;
    setStripe(stripeInstance);
  };

  const fetchCart = async () => {
    try {
      const response = await fetch('http://localhost:8000/cart/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (response.ok) {
        const data = await response.json();
        setCart(data);
      } else {
        setError('Failed to fetch cart');
      }
    } catch (err) {
      setError('Error fetching cart');
    } finally {
      setLoading(false);
    }
  };

  const createPaymentIntent = async () => {
    try {
      const response = await fetch('http://localhost:8000/payment/create-intent/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPaymentIntent(data);
        return data;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create payment intent');
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const handlePayment = async () => {
    if (!cart || !cart.items || cart.items.length === 0) {
      setError('Cart is empty');
      return;
    }

    if (!stripe || !elements) {
      setError('Stripe failed to load');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      // Create payment intent
      const intentData = await createPaymentIntent();

      // Create elements
      const elementsInstance = stripe.elements();
      setElements(elementsInstance);

      // Create card element
      const cardElementInstance = elementsInstance.create('card', {
        style: {
          base: {
            fontSize: '16px',
            color: '#424770',
            '::placeholder': {
              color: '#aab7c4',
            },
          },
          invalid: {
            color: '#9e2146',
          },
        },
      });

      setCardElement(cardElementInstance);

      // Mount card element
      cardElementInstance.mount('#card-element');

      // Confirm payment
      const { error, paymentIntent: confirmedIntent } = await stripe.confirmCardPayment(
        intentData.client_secret,
        {
          payment_method: {
            card: cardElementInstance,
          },
        }
      );

      if (error) {
        throw new Error(error.message);
      }

      if (confirmedIntent.status === 'succeeded') {
        // Create order
        await createOrder(confirmedIntent.id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const createOrder = async (paymentIntentId) => {
    try {
      const response = await fetch('http://localhost:8000/payment/create-order/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          payment_intent_id: paymentIntentId,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        alert('Payment successful! Order created.');
        navigate('/orders');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create order');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const getTotal = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((sum, item) => sum + (item.subtotal || 0), 0);
  };

  if (loading) return <div className="checkout-loading">Loading checkout...</div>;
  if (error && !processing) return <div className="checkout-error">{error}</div>;
  if (!cart) return <div className="checkout-error">No cart found.</div>;

  return (
    <div className="checkout-container">
      <h2>Checkout</h2>
      
      <div className="checkout-content">
        <div className="order-summary">
          <h3>Order Summary</h3>
          <div className="order-items">
            {cart.items && cart.items.length > 0 ? (
              cart.items.map((item) => (
                <div key={item.id} className="order-item">
                  <div className="item-details">
                    <div className="item-name">
                      {item.variant_details?.product_name || 'Unknown Product'}
                    </div>
                    <div className="item-variant">
                      Size: {item.variant_details?.size || 'N/A'} | 
                      Color: {item.variant_details?.color || 'N/A'}
                    </div>
                    <div className="item-quantity">
                      Quantity: {item.quantity}
                    </div>
                  </div>
                  <div className="item-price">₹{item.subtotal}</div>
                </div>
              ))
            ) : (
              <div className="empty-cart">Your cart is empty.</div>
            )}
          </div>
          
          <div className="order-total">
            <strong>Total: ₹{getTotal()}</strong>
          </div>
        </div>

        <div className="payment-section">
          <h3>Payment Information</h3>
          <div className="payment-info">
            <p>Enter your payment details below:</p>
            <div className="card-element-container">
              <div id="card-element" className="card-element"></div>
            </div>
            <div className="test-card-info">
              <strong>Test Card:</strong> 4242 4242 4242 4242<br />
              <strong>Expiry:</strong> Any future date<br />
              <strong>CVC:</strong> Any 3 digits<br />
              <strong>ZIP:</strong> Any 5 digits
            </div>
          </div>
          
          <button 
            className="pay-button"
            onClick={handlePayment}
            disabled={processing || !cart.items || cart.items.length === 0}
          >
            {processing ? 'Processing Payment...' : `Pay ₹${getTotal()}`}
          </button>
          
          {error && <div className="payment-error">{error}</div>}
        </div>
      </div>
    </div>
  );
}

export default Checkout;
