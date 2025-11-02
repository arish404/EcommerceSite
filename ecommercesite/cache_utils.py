from django.core.cache import cache
from django.conf import settings
import json
from functools import wraps

def cache_result(timeout_key, key_prefix=""):
    """
    Decorator to cache function results in Redis
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Generate cache key
            cache_key = f"{key_prefix}:{func.__name__}"
            if args:
                cache_key += f":{hash(str(args))}"
            if kwargs:
                cache_key += f":{hash(str(sorted(kwargs.items())))}"
            
            # Try to get from cache
            timeout = settings.CACHE_TIMEOUT.get(timeout_key, 300)
            cached_result = cache.get(cache_key)
            
            if cached_result is not None:
                # Return the cached data as a Response object
                from rest_framework.response import Response
                return Response(cached_result)
            
            # Execute function and cache the data (not the Response object)
            result = func(*args, **kwargs)
            
            # Extract data from Response object for caching
            if hasattr(result, 'data'):
                cache.set(cache_key, result.data, timeout)
            
            return result
        
        return wrapper
    return decorator

def invalidate_cache_pattern(pattern):
    """
    Invalidate cache entries matching a pattern
    """
    try:
        # Get all cache keys matching pattern
        keys = cache._cache.get_client().keys(f"*{pattern}*")
        if keys:
            cache._cache.get_client().delete(*keys)
    except Exception as e:
        print(f"Cache invalidation error: {e}")

def invalidate_product_cache():
    """Invalidate all product-related cache"""
    invalidate_cache_pattern("products")
    invalidate_cache_pattern("list_products")
    invalidate_cache_pattern("get_seller_products")

def invalidate_dashboard_cache(user_id=None):
    """Invalidate dashboard cache"""
    if user_id:
        invalidate_cache_pattern(f"dashboard:{user_id}")
    else:
        invalidate_cache_pattern("dashboard")

def invalidate_order_cache(user_id=None):
    """Invalidate order-related cache"""
    if user_id:
        invalidate_cache_pattern(f"orders:{user_id}")
    else:
        invalidate_cache_pattern("orders")
