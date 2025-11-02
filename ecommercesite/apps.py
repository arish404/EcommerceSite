from django.apps import AppConfig


class EcommercesiteConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'ecommercesite'

    def ready(self):
        import ecommercesite.signals