import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import SellerDashboard from "./SellerDashboard";
import MyProducts from "./MyProducts";
import AddProduct from "../products/AddProduct";
import SellerOrders from "./SellerOrders";
import Cart from "../cart/Cart";
import { logout } from "../auth/logoutHelper";

const menuItems = [
  { key: "dashboard", label: "Dashboard", icon: "📊" },
  { key: "products", label: "My Products", icon: "📦" },
  { key: "cart", label: "Cart", icon: "🛒" },
  { key: "orders", label: "Orders Received", icon: "📬" },
  { key: "logout", label: "Logout", icon: "🚪" },
];

export default function SellerProfile() {
  const [searchParams] = useSearchParams();
  const [selected, setSelected] = useState("dashboard");

  // Set initial tab based on URL parameter
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && menuItems.some(item => item.key === tab)) {
      setSelected(tab);
    }
  }, [searchParams]);

  const handleLogout = () => {
    logout();
  };

  const renderContent = () => {
    switch (selected) {
      case "dashboard":
        return <SellerDashboard />;
      case "products":
        return <MyProducts />;
      case "cart":
        return <Cart />;
      case "orders":
        return <SellerOrders />;
      case "logout":
        handleLogout();
        return null;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-base flex">
      <aside className="w-64 bg-white border-r border-gray-200 shadow-sm">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-8">Seller Panel</h2>
          <ul className="space-y-2">
            {menuItems.map(item => (
              <li key={item.key}>
                <button
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                    selected === item.key
                      ? "bg-primary text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                  onClick={() => setSelected(item.key)}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        {renderContent()}
      </main>
    </div>
  );
}
