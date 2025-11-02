#!/usr/bin/env python3
"""
Simple test script to verify backend endpoints are working
Run this from the ecommerce directory: python test_endpoints.py
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_endpoint(endpoint, description):
    """Test a single endpoint"""
    try:
        response = requests.get(f"{BASE_URL}{endpoint}")
        print(f"✅ {description}")
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                print(f"   Items returned: {len(data)}")
                if data:
                    print(f"   Sample item keys: {list(data[0].keys())}")
            else:
                print(f"   Response keys: {list(data.keys())}")
        else:
            print(f"   Error: {response.text}")
        print()
        return response.status_code == 200
    except requests.exceptions.ConnectionError:
        print(f"❌ {description}")
        print(f"   Error: Cannot connect to {BASE_URL}")
        print(f"   Make sure Django server is running: python manage.py runserver")
        print()
        return False
    except Exception as e:
        print(f"❌ {description}")
        print(f"   Error: {str(e)}")
        print()
        return False

def main():
    print("🧪 Testing Backend Endpoints")
    print("=" * 50)
    
    # Test public endpoints
    endpoints = [
        ("/products/", "Products List (Home page)"),
        ("/shop/", "Shop Products"),
        ("/shop/filters/", "Shop Filters"),
    ]
    
    results = []
    for endpoint, description in endpoints:
        results.append(test_endpoint(endpoint, description))
    
    print("📊 Summary")
    print("=" * 20)
    success_count = sum(results)
    total_count = len(results)
    
    if success_count == total_count:
        print(f"✅ All {total_count} endpoints working!")
    else:
        print(f"❌ {total_count - success_count} out of {total_count} endpoints failed")
        print("\n💡 Troubleshooting:")
        print("1. Make sure Django server is running: python manage.py runserver")
        print("2. Check if database has products: python manage.py shell")
        print("3. Run migrations: python manage.py migrate")
        print("4. Check Django logs for errors")

if __name__ == "__main__":
    main()
