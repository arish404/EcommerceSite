import React, { useState, useEffect } from "react";
import { authFetch } from "../auth/authFetch";
import { useSearchParams } from "react-router-dom";
import { showToast, handleApiError } from "../utils/toast";
import toast from 'react-hot-toast';

function AddVariant() {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get('product');
  
  const [form, setForm] = useState({
    product: productId || "",
    size: "",
    color: "",
    price: "",
    stock: "",
    image: null,
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await authFetch("http://localhost:8000/products/my/");
        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        }
      } catch (err) {
        console.error("Error loading products:", err);
      }
    }
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setForm({ ...form, image: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const loadingToast = showToast.loading("Adding variant...");
    
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && value !== "") {
        formData.append(key, value);
      }
    });

    try {
      const res = await authFetch("http://localhost:8000/variants/add/", {
        method: "POST",
        body: formData,
      });
      
      toast.dismiss(loadingToast);
      
      if (res.ok) {
        showToast.success("Variant added successfully!");
        setForm({ 
          product: productId || "", 
          size: "", 
          color: "", 
          price: "", 
          stock: "", 
          image: null 
        });
        setTimeout(() => {
          window.location.href = "/seller/profile";
        }, 1500);
      } else {
        const data = await res.json();
        showToast.error(data.detail || "Failed to add variant");
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      handleApiError(error, "Error adding variant");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-800">
            Add Product Variant
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Add size, color, and pricing options to your product
          </p>
        </div>
        
        <form className="mt-8 space-y-6 bg-white p-8 rounded-lg shadow-lg border border-accent" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {!productId && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Product
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  name="product"
                  value={form.product}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose a product</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Size (e.g., S, M, L, XL)
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-500"
                name="size"
                placeholder="Enter size"
                value={form.size}
                onChange={handleChange}
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Color
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-500"
                name="color"
                placeholder="Enter color"
                value={form.color}
                onChange={handleChange}
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price (₹)
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-500"
                name="price"
                type="number"
                step="0.01"
                placeholder="Enter price"
                value={form.price}
                onChange={handleChange}
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stock Quantity
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-500"
                name="stock"
                type="number"
                placeholder="Enter stock quantity"
                value={form.stock}
                onChange={handleChange}
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Product Image
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                name="image"
                type="file"
                accept="image/*"
                onChange={handleChange}
              />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-secondary text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Adding..." : "Add Variant"}
          </button>
        </form>
        
        <div className="text-center">
          <button
            onClick={() => window.location.href = "/seller/profile"}
            className="text-primary hover:text-secondary font-medium"
          >
            ← Back to Profile
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddVariant;
