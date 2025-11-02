import React, { useEffect, useState } from "react";
import { authFetch } from "../auth/authFetch";

function OrderList({ sellerView = false }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const url = sellerView
      ? "http://localhost:8000/orders/seller/"
      : "http://localhost:8000/orders/user/";
    
    async function loadOrders() {
      try {
        const res = await authFetch(url);
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        } else {
          setError("Failed to fetch orders");
        }
      } catch (err) {
        setError("Error loading orders");
      } finally {
        setLoading(false);
      }
    }
    
    loadOrders();
  }, [sellerView]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-lg text-gray-600">Loading orders...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-lg text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-8">
          {sellerView ? "Orders Received" : "Your Orders"}
        </h2>

        {orders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-lg shadow-md">
            <p className="text-xl text-gray-600">
              {sellerView ? "No orders received yet" : "No orders found"}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-accent rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">Order #{order.id}</h3>
                      {!sellerView && <p className="text-sm text-gray-600">Date: {formatDate(order.created_at)}</p>}
                      {sellerView && order.customer && <p className="text-sm text-gray-600">Customer: {order.customer}</p>}
                    </div>
                    <div className="flex gap-2">
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'shipped' ? 'bg-purple-100 text-purple-800' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.status}
                      </span>
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                        order.payment_status === 'paid' ? 'bg-green-100 text-green-800' :
                        order.payment_status === 'failed' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.payment_status}
                      </span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Order Items:</h4>
                    <div className="space-y-2">
                      {order.items && order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                          <span className="text-sm text-gray-800">
                            {item.product_variant_name || `Item ${idx + 1}`}
                          </span>
                          <span className="text-sm text-gray-800">Qty: {item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <p className="text-lg font-bold text-gray-800">
                      Total: ₹{order.total_price?.toFixed(2) || '0.00'}
                    </p>
                    {!sellerView && order.payment_status === 'pending' && (
                      <a
                        href={`/orders/${order.id}/pay`}
                        className="bg-primary hover:bg-secondary text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
                      >
                        Pay Now
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderList;
