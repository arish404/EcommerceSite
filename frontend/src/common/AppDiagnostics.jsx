import React, { useEffect, useState } from "react";

function AppDiagnostics() {
  const [diagnostics, setDiagnostics] = useState({
    backendConnection: 'testing...',
    productsEndpoint: 'testing...',
    shopEndpoint: 'testing...',
    shopFiltersEndpoint: 'testing...'
  });

  useEffect(() => {
    runDiagnostics();
  }, []);

  const runDiagnostics = async () => {
    const results = { ...diagnostics };

    // Test backend connection
    try {
      const response = await fetch("http://localhost:8000/products/");
      if (response.ok) {
        const data = await response.json();
        results.backendConnection = `✅ Connected (${data.length} products)`;
        results.productsEndpoint = `✅ Working (${data.length} products)`;
      } else {
        results.backendConnection = `❌ HTTP ${response.status}`;
        results.productsEndpoint = `❌ HTTP ${response.status}`;
      }
    } catch (error) {
      results.backendConnection = `❌ Connection failed: ${error.message}`;
      results.productsEndpoint = `❌ Connection failed`;
    }

    // Test shop endpoint
    try {
      const response = await fetch("http://localhost:8000/shop/");
      if (response.ok) {
        const data = await response.json();
        results.shopEndpoint = `✅ Working (${data.length} products)`;
      } else {
        results.shopEndpoint = `❌ HTTP ${response.status}`;
      }
    } catch (error) {
      results.shopEndpoint = `❌ Connection failed`;
    }

    // Test shop filters endpoint
    try {
      const response = await fetch("http://localhost:8000/shop/filters/");
      if (response.ok) {
        const data = await response.json();
        results.shopFiltersEndpoint = `✅ Working (${data.categories?.length || 0} categories, ${data.brands?.length || 0} brands)`;
      } else {
        results.shopFiltersEndpoint = `❌ HTTP ${response.status}`;
      }
    } catch (error) {
      results.shopFiltersEndpoint = `❌ Connection failed`;
    }

    setDiagnostics(results);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
        🔧 App Diagnostics
      </h1>
      
      <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto">
        <h2 className="text-xl font-semibold mb-4">Backend Connection Status</h2>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <span className="font-medium">Backend Server:</span>
            <span className="font-mono text-sm">{diagnostics.backendConnection}</span>
          </div>
          
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <span className="font-medium">Products Endpoint:</span>
            <span className="font-mono text-sm">{diagnostics.productsEndpoint}</span>
          </div>
          
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <span className="font-medium">Shop Endpoint:</span>
            <span className="font-mono text-sm">{diagnostics.shopEndpoint}</span>
          </div>
          
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <span className="font-medium">Shop Filters:</span>
            <span className="font-mono text-sm">{diagnostics.shopFiltersEndpoint}</span>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">About the Chrome Extension Error:</h3>
          <p className="text-blue-700 text-sm">
            The error "A listener indicated an asynchronous response by returning true, but the message channel closed before a response was received" 
            is caused by browser extensions (like ad blockers, password managers, or dev tools) and does NOT affect your application functionality.
          </p>
        </div>

        <div className="mt-4 p-4 bg-green-50 rounded-lg">
          <h3 className="font-semibold text-green-800 mb-2">Quick Fixes:</h3>
          <ul className="text-green-700 text-sm space-y-1">
            <li>• Disable browser extensions temporarily to test</li>
            <li>• Use incognito mode to test without extensions</li>
            <li>• Check if Django server is running: <code>python manage.py runserver</code></li>
            <li>• Run migrations: <code>python manage.py migrate</code></li>
            <li>• Create sample data: <code>python manage.py create_sample_products</code></li>
          </ul>
        </div>

        <button 
          onClick={runDiagnostics}
          className="mt-4 w-full bg-primary hover:bg-secondary text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
        >
          🔄 Re-run Diagnostics
        </button>
      </div>
    </div>
  );
}

export default AppDiagnostics;
