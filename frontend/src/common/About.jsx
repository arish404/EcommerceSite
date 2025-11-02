import React from "react";

function About() {
  return (
    <div className="min-h-screen bg-base py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">About TeeStore</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your premier destination for high-quality t-shirts and apparel. We're passionate about bringing you the best in fashion and comfort.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 mb-16">
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Our Story</h2>
            <p className="text-gray-600 leading-relaxed">
              Founded in 2024, TeeStore began as a small passion project with a simple mission: to provide 
              high-quality, comfortable t-shirts that people love to wear. What started as a local business 
              has grown into a trusted online platform serving customers worldwide.
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed">
              We believe that everyone deserves access to quality apparel at fair prices. Our mission is to 
              connect customers with amazing products while supporting independent sellers and creators 
              in building their businesses.
            </p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-lg shadow-lg mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Why Choose TeeStore?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Quality Guaranteed</h3>
              <p className="text-gray-600">Every product is carefully curated and quality-checked before reaching you.</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Fair Prices</h3>
              <p className="text-gray-600">Competitive pricing with no hidden fees or markups.</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Fast Shipping</h3>
              <p className="text-gray-600">Quick and reliable delivery to your doorstep.</p>
            </div>
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Join Our Community</h2>
          <p className="text-gray-600 mb-8">
            Whether you're a customer looking for great products or a seller wanting to reach more customers, 
            TeeStore is here to help you succeed.
          </p>
          <div className="flex justify-center space-x-4">
            <a href="/products" className="bg-primary hover:bg-secondary text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200">
              Start Shopping
            </a>
            <a href="/register" className="bg-white hover:bg-gray-50 text-primary border border-primary px-6 py-3 rounded-lg font-medium transition-colors duration-200">
              Become a Seller
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default About;
