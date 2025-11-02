from django.urls import path
from .views.auth_views import register, protected_view, me, get_dashboard_redirect, get_orders_redirect
from .views.product_views import list_products, add_product, add_variant, get_seller_products, shop_products, get_shop_filters
from .views.seller_views import create_seller_profile, show_seller_profile, update_seller_profile, get_seller_dashboard
from .views.customer_views import (
    get_customer_profile, update_customer_profile, get_customer_dashboard,
    get_customer_addresses, create_customer_address, update_customer_address,
    delete_customer_address, set_default_address
)
from .views.cart_views import get_cart, add_to_cart, remove_cart_item, update_cart_item_quantity
import ecommercesite.views.order_views as order
from .views.payment_views import create_payment_intent, create_order_from_cart, stripe_webhook
from .views.page_views import about_page, faqs_page, contact_page

urlpatterns = [
    # Auth
    path("register/", register, name="register"),
    path("protected/", protected_view, name="protected"),
    path('me/', me, name='me'),
    path('dashboard/', get_dashboard_redirect, name='get_dashboard_redirect'),

    # Products
    path("products/", list_products, name="list_products"),
    path("products/add/", add_product, name="add_product"),
    path("products/my/", get_seller_products, name="get_seller_products"),
    path("variants/add/", add_variant, name="add_variant"),
    
    # Shop
    path("shop/", shop_products, name="shop_products"),
    path("shop/filters/", get_shop_filters, name="get_shop_filters"),

    # Seller
    path("seller/profile/create/", create_seller_profile, name="create_seller_profile"),
    path("seller/profile/", show_seller_profile, name="show_seller_profile"),
    path("seller/profile/update/", update_seller_profile, name="update_seller_profile"),
    path("seller/dashboard/", get_seller_dashboard, name="get_seller_dashboard"),

    # Customer Profile & Dashboard
    path("customer/profile/", get_customer_profile, name="get_customer_profile"),
    path("customer/profile/update/", update_customer_profile, name="update_customer_profile"),
    path("customer/dashboard/", get_customer_dashboard, name="get_customer_dashboard"),
    
    # Customer Address Management
    path("customer/addresses/", get_customer_addresses, name="get_customer_addresses"),
    path("customer/addresses/create/", create_customer_address, name="create_customer_address"),
    path("customer/addresses/<int:address_id>/update/", update_customer_address, name="update_customer_address"),
    path("customer/addresses/<int:address_id>/delete/", delete_customer_address, name="delete_customer_address"),
    path("customer/addresses/<int:address_id>/set-default/", set_default_address, name="set_default_address"),

    # Cart
    path("cart/", get_cart, name="get_cart"),
    path("cart/add/", add_to_cart, name="add_to_cart"),
    path("cart/remove/<int:item_id>/", remove_cart_item, name="remove_cart_item"),
    path("cart/update/<int:item_id>/", update_cart_item_quantity, name="update_cart_item_quantity"),

    #order
    path('orders/', get_orders_redirect, name='get_orders_redirect'),
    path('orders/place/', order.place_order, name='place_order'),
    path('orders/user/', order.list_user_orders, name='list_user_orders'),
    path('orders/seller/', order.list_seller_orders, name='list_seller_orders'),
    path('orders/<int:order_id>/pay/', order.simulate_payment, name='simulate_payment'),
    path('orders/<int:order_id>/status/', order.update_order_status, name='update_order_status'),
    
    # Payment
    path('payment/create-intent/', create_payment_intent, name='create_payment_intent'),
    path('payment/create-order/', create_order_from_cart, name='create_order_from_cart'),
    path('payment/webhook/', stripe_webhook, name='stripe_webhook'),
    
    # Public Pages
    path('about/', about_page, name='about_page'),
    path('faqs/', faqs_page, name='faqs_page'),
    path('contact/', contact_page, name='contact_page'),
]
