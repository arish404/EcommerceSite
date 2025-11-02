import React, { useEffect, useState } from "react";
import defaultImg from "../assets/default.jpg";
import { authFetch } from '../auth/authFetch';
import { showToast, handleApiError } from '../utils/toast';
import toast from 'react-hot-toast';

function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [modalProduct, setModalProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addCartLoading, setAddCartLoading] = useState(false);

  useEffect(() => {
    loadProducts();
    loadFilters();
  }, [selectedCategory, selectedBrand]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      let url = "http://localhost:8000/shop/";
      const params = new URLSearchParams();
      
      if (selectedCategory !== "all") {
        params.append("category", selectedCategory);
      }
      if (selectedBrand !== "all") {
        params.append("brand", selectedBrand);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const res = await fetch(url);
      if (res && res.ok) {
        const data = await res.json();
        setProducts(data);
        setLoading(false);
      } else {
        setError("Failed to fetch products");
        setLoading(false);
      }
    } catch (err) {
      setError("Error loading products");
      setLoading(false);
    }
  };

  const loadFilters = async () => {
    try {
      const res = await fetch("http://localhost:8000/shop/filters/");
      if (res && res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
        setBrands(data.brands || []);
      }
    } catch (err) {
      console.error("Error loading filters:", err);
    }
  };

  const openModal = (product) => {
    setModalProduct(product);
    setSelectedVariant(product.variants && product.variants.length > 0 ? product.variants[0] : null);
    setQuantity(1);
  };

  const closeModal = () => {
    setModalProduct(null);
    setSelectedVariant(null);
    setQuantity(1);
  };

  const handleVariantChange = (e) => {
    const variantId = e.target.value;
    const variant = modalProduct.variants.find(v => String(v.id) === String(variantId));
    setSelectedVariant(variant);
  };

  const handleQuantityChange = (delta) => {
    setQuantity(q => Math.max(1, q + delta));
  };

  const handleAddToCart = async () => {
    if (!selectedVariant) return;
    setAddCartLoading(true);
    
    const loadingToast = showToast.loading("Adding to cart...");

    try {
      const res = await authFetch("http://localhost:8000/cart/add/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ variant_id: selectedVariant.id, quantity }),
      });
      
      toast.dismiss(loadingToast);
      
      if (res.ok) {
        showToast.success("Added to cart!");
      } else {
        const data = await res.json();
        showToast.error(data.error || "Failed to add to cart");
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      handleApiError(error, "Error adding to cart");
    }
    setAddCartLoading(false);
  };

  const groupProductsByCategory = () => {
    const grouped = {};
    products.forEach(product => {
      const category = product.category || 'Uncategorized';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(product);
    });
    return grouped;
  };

  const groupProductsByBrand = () => {
    const grouped = {};
    products.forEach(product => {
      const brand = product.brand || 'Unbranded';
      if (!grouped[brand]) {
        grouped[brand] = [];
      }
      grouped[brand].push(product);
    });
    return grouped;
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-64">
      <div className="text-lg text-gray-600">Loading shop...</div>
    </div>
  );
  
  if (error) return (
    <div className="flex justify-center items-center min-h-64">
      <div className="text-lg text-red-600">{error}</div>
    </div>
  );

  const groupedProducts = selectedCategory !== "all" ? 
    groupProductsByCategory() : 
    groupProductsByBrand();

  return (
    <>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">Shop T-Shirts</h1>
        
        {/* Filter Controls */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Category:</label>
            <select 
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setSelectedBrand("all");
              }}
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Brand:</label>
            <select 
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              value={selectedBrand}
              onChange={(e) => {
                setSelectedBrand(e.target.value);
                setSelectedCategory("all");
              }}
            >
              <option value="all">All Brands</option>
              {brands.map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Products Display */}
        {Object.keys(groupedProducts).length === 0 ? (
          <div className="text-center text-gray-600 py-12">
            <p className="text-lg">No products found matching your criteria.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {Object.entries(groupedProducts).map(([groupName, groupProducts]) => (
              <div key={groupName} className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 border-b-2 border-primary pb-2">
                  {selectedCategory !== "all" ? `${groupName} Collection` : `${groupName} Brand`}
                </h2>
                
                {/* Row-wise layout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {groupProducts.map((product) => {
                    let image = defaultImg;
                    let price = null;
                    
                    if (product.image) {
                      image = product.image;
                    } else if (product.variants && product.variants.length > 0) {
                      image = product.variants[0].image || defaultImg;
                    }
                    
                    if (product.variants && product.variants.length > 0) {
                      price = product.variants[0].price;
                    }
                    
                    return (
                      <div 
                        className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow duration-300 cursor-pointer group"
                        key={product.id} 
                        onClick={() => openModal(product)}
                      >
                        <div className="relative overflow-hidden rounded-lg mb-3">
                          <img
                            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                            src={image.startsWith("http") ? image : image === defaultImg ? defaultImg : `http://localhost:8000${image}`}
                            alt={product.name}
                            onError={(e) => (e.target.src = defaultImg)}
                          />
                          {product.brand && (
                            <div className="absolute top-2 left-2 bg-primary text-white px-2 py-1 rounded text-xs font-medium">
                              {product.brand}
                            </div>
                          )}
                        </div>
                        
                        <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">{product.name}</h3>
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                        
                        {price && (
                          <div className="flex justify-between items-center">
                            <p className="text-primary font-bold text-lg">₹{price}</p>
                            <button className="bg-primary hover:bg-secondary text-white px-3 py-1 rounded text-sm font-medium transition-colors duration-200">
                              View Details
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Product Modal */}
      {modalProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={closeModal}>
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <button 
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl font-bold"
                onClick={closeModal}
              >
                &times;
              </button>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <img
                    className="w-full h-64 object-cover rounded-lg"
                    src={selectedVariant && selectedVariant.image ? `http://localhost:8000${selectedVariant.image}` : defaultImg}
                    alt={modalProduct.name}
                    onError={e => (e.target.src = defaultImg)}
                  />
                </div>
                
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-gray-800">{modalProduct.name}</h2>
                  <p className="text-gray-600">{modalProduct.description}</p>
                  
                  {modalProduct.brand && (
                    <p className="text-sm text-gray-500">Brand: <span className="font-medium">{modalProduct.brand}</span></p>
                  )}
                  
                  {modalProduct.category && (
                    <p className="text-sm text-gray-500">Category: <span className="font-medium">{modalProduct.category}</span></p>
                  )}
                  
                  {modalProduct.variants && modalProduct.variants.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Select Variant:</label>
                      <select 
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        value={selectedVariant ? selectedVariant.id : ""} 
                        onChange={handleVariantChange}
                      >
                        {modalProduct.variants.map(variant => (
                          <option key={variant.id} value={variant.id}>
                            {variant.size} / {variant.color} - ₹{variant.price}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  
                  {selectedVariant && (
                    <div className="flex items-center space-x-4">
                      <span className="text-primary font-bold text-2xl">₹{selectedVariant.price}</span>
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">In Stock</span>
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-4">
                    <label className="text-sm font-medium text-gray-700">Quantity:</label>
                    <div className="flex items-center space-x-2">
                      <button 
                        className="bg-gray-200 hover:bg-gray-300 text-gray-700 w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-200"
                        onClick={() => handleQuantityChange(-1)} 
                        disabled={quantity <= 1}
                      >
                        -
                      </button>
                      <span className="text-lg font-medium w-8 text-center">{quantity}</span>
                      <button 
                        className="bg-gray-200 hover:bg-gray-300 text-gray-700 w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-200"
                        onClick={() => handleQuantityChange(1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  
                  <button
                    className="w-full bg-primary hover:bg-secondary text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 disabled:opacity-50"
                    onClick={handleAddToCart}
                    disabled={addCartLoading || !selectedVariant}
                  >
                    {addCartLoading ? "Adding..." : "Add to Cart"}
                  </button>
                  
                  <button
                    className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-lg font-medium transition-colors duration-200"
                    onClick={() => window.location.href = "/cart"}
                  >
                    Go to Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Shop;
