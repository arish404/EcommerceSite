import React from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { logout } from "../auth/logoutHelper";
import "../index.css";

function Navbar() {
  const navigate = useNavigate();
  const username = localStorage.getItem("username");
  const userType = localStorage.getItem("user_type");
  
  // Don't render navbar if user is not authenticated
  if (!username || !userType) {
    return null;
  }

  const handleLogout = () => {
    logout();
  };

  const getProfileLink = () => {
    if (!username) return "/login";
    
    if (userType === "seller") {
      return "/seller/profile";
    } else if (userType === "customer") {
      return "/customer/profile";
    }
    
    return "/login";
  };

  const getCartLink = () => {
    if (!username) return "/login";
    
    if (userType === "seller") {
      return "/seller/profile?tab=cart";
    } else if (userType === "customer") {
      return "/customer/profile?tab=cart";
    }
    
    return "/login";
  };

  return (
    <nav className="bg-accent text-white p-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <div className="flex items-center">
          <Link to="/products" className="flex items-center space-x-2">
            <img src={logo} alt="Logo" className="w-12 h-12 rounded-full" />
            <span className="text-xl font-bold text-white">TeeStore</span>
          </Link>
        </div>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center space-x-6">
          <Link to="/products" className="text-white hover:text-primary transition-colors duration-200 font-medium">
            Home
          </Link>
          {username && (
            <Link to="/shop" className="text-white hover:text-primary transition-colors duration-200 font-medium">
              Shop
            </Link>
          )}
          {username && (
            <Link to="/about" className="text-white hover:text-primary transition-colors duration-200 font-medium">
              About
            </Link>
          )}
          {username && (
            <Link to="/faqs" className="text-white hover:text-primary transition-colors duration-200 font-medium">
              FAQ's
            </Link>
          )}
          {username && (
            <Link to="/contact" className="text-white hover:text-primary transition-colors duration-200 font-medium">
              Contact Us
            </Link>
          )}

        </div>

        {/* Right Side Actions */}
        <div className="flex items-center space-x-4">
          <Link 
            to={getProfileLink()} 
            className="text-white hover:text-primary transition-colors duration-200 p-2 rounded-full hover:bg-white hover:bg-opacity-10"
            title="Profile"
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="4"/>
              <path d="M4 20c0-4 4-7 8-7s8 3 8 7"/>
            </svg>
          </Link>
          
          <Link 
            to={getCartLink()} 
            className="text-white hover:text-primary transition-colors duration-200 p-2 rounded-full hover:bg-white hover:bg-opacity-10"
            title="Cart"
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
          </Link>

          <button 
            onClick={handleLogout}
            className="bg-primary hover:bg-secondary text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar; 