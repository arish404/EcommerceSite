import React, { useState } from "react";
import { authFetch } from "../auth/authFetch";
import { showToast, handleApiResponse, handleApiError } from "../utils/toast";
import toast from 'react-hot-toast';
import "../index.css";

const T_SHIRT_TYPES = [
  { value: 'basic', label: 'Basic T-Shirt' },
  { value: 'polo', label: 'Polo Shirt' },
  { value: 'v-neck', label: 'V-Neck T-Shirt' },
  { value: 'crew-neck', label: 'Crew Neck T-Shirt' },
  { value: 'tank-top', label: 'Tank Top' },
  { value: 'long-sleeve', label: 'Long Sleeve T-Shirt' },
  { value: 'graphic', label: 'Graphic T-Shirt' },
  { value: 'sports', label: 'Sports T-Shirt' },
];

const MATERIALS = [
  { value: 'cotton', label: '100% Cotton' },
  { value: 'cotton-blend', label: 'Cotton Blend' },
  { value: 'polyester', label: 'Polyester' },
  { value: 'tri-blend', label: 'Tri-Blend' },
  { value: 'organic-cotton', label: 'Organic Cotton' },
];

function AddProduct() {
  const [form, setForm] = useState({ 
    name: "", 
    description: "",
    t_shirt_type: "basic",
    material: "cotton",
    brand: "",
    short_description: "",
    tags: "",
    image: null,
    is_active: true
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === 'file') {
      setForm({ ...form, [name]: files[0] });
    } else if (type === 'checkbox') {
      setForm({ ...form, [name]: checked });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Show loading toast
    const loadingToast = showToast.loading("Adding t-shirt...");
    
    // Prepare form data for file upload
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && value !== "") {
        if (key === 'tags' && value) {
          formData.append(key, value.split(',').map(tag => tag.trim()).join(','));
        } else {
          formData.append(key, value);
        }
      }
    });
    
    try {
      const res = await authFetch("http://localhost:8000/products/add/", {
        method: "POST",
        body: formData,
      });
      
      // Dismiss loading toast
      toast.dismiss(loadingToast);
      
      if (res.ok) {
        showToast.success("T-Shirt added successfully!");
        setForm({ 
          name: "", 
          description: "",
          t_shirt_type: "basic",
          material: "cotton",
          brand: "",
          short_description: "",
          tags: "",
          image: null,
          is_active: true
        });
        setTimeout(() => {
          window.location.href = "/seller/profile";
        }, 1500);
      } else {
        const data = await res.json();
        showToast.error(data.detail || "Failed to add t-shirt");
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      handleApiError(error, "Error adding t-shirt");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-800">
            Add T-Shirt
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Create a new t-shirt listing
          </p>
        </div>
        
        <form className="mt-8 space-y-6 bg-white p-8 rounded-lg shadow-lg border border-accent" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                T-Shirt Name *
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-500"
                name="name"
                placeholder="e.g., Classic Cotton T-Shirt"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Short Description
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-500"
                name="short_description"
                placeholder="e.g., Comfortable everyday t-shirt"
                value={form.short_description}
                onChange={handleChange}
                maxLength={255}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Description *
              </label>
              <textarea
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-500"
                name="description"
                placeholder="Describe the t-shirt features, fit, comfort, etc."
                value={form.description}
                onChange={handleChange}
                rows={4}
                required
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  T-Shirt Type *
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  name="t_shirt_type"
                  value={form.t_shirt_type}
                  onChange={handleChange}
                  required
                >
                  {T_SHIRT_TYPES.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Material *
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  name="material"
                  value={form.material}
                  onChange={handleChange}
                  required
                >
                  {MATERIALS.map(material => (
                    <option key={material.value} value={material.value}>
                      {material.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-500"
                name="brand"
                placeholder="e.g., Nike, Adidas, Generic"
                value={form.brand}
                onChange={handleChange}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tags
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-500"
                name="tags"
                placeholder="e.g., casual, comfortable, cotton, summer (comma-separated)"
                value={form.tags}
                onChange={handleChange}
              />
              <p className="text-xs text-gray-500 mt-1">Separate multiple tags with commas</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                T-Shirt Image
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                name="image"
                type="file"
                accept="image/*"
                onChange={handleChange}
              />
              <p className="text-xs text-gray-500 mt-1">Upload a clear image of the t-shirt</p>
              {form.image && (
                <div className="mt-2">
                  <img
                    src={URL.createObjectURL(form.image)}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded-lg border border-gray-300"
                  />
                </div>
              )}
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_active"
                name="is_active"
                checked={form.is_active}
                onChange={handleChange}
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label htmlFor="is_active" className="ml-2 block text-sm text-gray-700">
                Active (T-Shirt will be visible to customers)
              </label>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-secondary text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Adding T-Shirt..." : "Add T-Shirt"}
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

export default AddProduct;
