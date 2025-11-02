import React, { useEffect, useState } from "react";
import { authFetch } from "../auth/authFetch";
import defaultImg from "../assets/default.jpg";

export default function MyProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalProduct, setModalProduct] = useState(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await authFetch("http://localhost:8000/products/my/");
        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        } else {
          setError("Failed to fetch products");
        }
      } catch (err) {
        setError("Error loading products");
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }
    
    try {
      // Note: You may need to add a delete endpoint in the backend
      const res = await authFetch(`http://localhost:8000/products/${productId}/`, {
        method: "DELETE",
      });
      
      if (res.ok) {
        setProducts(products.filter(p => p.id !== productId));
      }
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-lg text-gray-600">Loading products...</div>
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
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">My Products</h2>
          <button
            onClick={() => window.location.href = "/products/add"}
            className="bg-primary hover:bg-secondary text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
          >
            Add New Product
          </button>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-lg shadow-md">
            <p className="text-xl text-gray-600 mb-4">No products found</p>
            <button
              onClick={() => window.location.href = "/products/add"}
              className="bg-primary hover:bg-secondary text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
            >
              Add Your First Product
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => {
              let image = defaultImg;
              let priceRange = null;
              
              // Use product image first, then variant image, then default
              if (product.image) {
                image = product.image;
              } else if (product.variants && product.variants.length > 0) {
                image = product.variants[0].image || defaultImg;
              }
              
              if (product.variants && product.variants.length > 0) {
                const prices = product.variants.map(v => parseFloat(v.price));
                const minPrice = Math.min(...prices);
                const maxPrice = Math.max(...prices);
                priceRange = minPrice === maxPrice ? minPrice : `${minPrice} - ${maxPrice}`;
              }

              return (
                <div
                  className="bg-white border border-accent rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                  key={product.id}
                >
                  <img
                    className="w-full h-48 object-cover rounded-t-lg"
                    src={image.startsWith("http") ? image : image === defaultImg ? defaultImg : `http://localhost:8000${image}`}
                    alt={product.name}
                    onError={(e) => (e.target.src = defaultImg)}
                  />
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-800 mb-2 line-clamp-1">{product.name}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                    <div className="flex justify-between items-center mb-3">
                      {priceRange && (
                        <p className="text-primary font-bold text-lg">₹{priceRange}</p>
                      )}
                      <span className="bg-accent text-gray-900 text-xs px-2 py-1 rounded">
                        {product.variants?.length || 0} variant(s)
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => window.location.href = `/variants/add?product=${product.id}`}
                        className="flex-1 bg-accent hover:bg-primary hover:text-white text-gray-900 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
                      >
                        Add Variant
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
