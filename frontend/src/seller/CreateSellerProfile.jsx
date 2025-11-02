import React, { useState } from "react";
import { authFetch } from "../auth/authFetch";
import { useNavigate } from "react-router-dom";
import { showToast, handleApiError } from "../utils/toast";
import toast from 'react-hot-toast';

function CreateSellerProfile() {
  const [form, setForm] = useState({
    company_name: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const loadingToast = showToast.loading("Creating seller profile...");
    
    try {
      const res = await authFetch("http://localhost:8000/seller/profile/create/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });
      
      toast.dismiss(loadingToast);
      
      if (res.ok) {
        showToast.success("Seller profile created successfully!");
        setTimeout(() => {
          navigate("/seller/profile");
        }, 1500);
      } else {
        const data = await res.json();
        showToast.error(data.error || "Failed to create seller profile");
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      handleApiError(error, "Error creating seller profile");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-800">
            Create Seller Profile
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Set up your seller profile to start selling
          </p>
        </div>
        
        <form className="mt-8 space-y-6 bg-white p-8 rounded-lg shadow-lg border border-accent" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <input 
              name="company_name" 
              placeholder="Company Name" 
              value={form.company_name} 
              onChange={handleChange} 
              required 
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-500"
            />
            <textarea 
              name="address" 
              placeholder="Business Address" 
              value={form.address} 
              onChange={handleChange} 
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-500"
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary hover:bg-secondary text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating..." : "Create Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateSellerProfile;