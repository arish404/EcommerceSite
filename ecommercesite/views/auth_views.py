from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from ecommercesite.serializer import RegisterSerializer
from rest_framework import status
from rest_framework_simplejwt.views import TokenObtainPairView
from ..serializer import CustomTokenObtainPairSerializer

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def protected_view(request):
    print({"message": f"Hello {request.user.username}, you're logged in as {request.user.user_type}"})
    return Response({
        "message": f"Hello {request.user.username}, you're logged in as {request.user.user_type}"
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    user = request.user
    data = {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'user_type': user.user_type,
        'profile_picture': user.profile_picture.url if user.profile_picture else None,
    }
    return Response(data)

# 📝 Registration view
@api_view(['POST'])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "User registered successfully"}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_dashboard_redirect(request):
    """Redirect to appropriate dashboard based on user type"""
    user = request.user
    
    if user.user_type == 'seller':
        return Response({
            "redirect_to": "/seller/dashboard",
            "user_type": "seller"
        }, status=200)
    elif user.user_type == 'customer':
        return Response({
            "redirect_to": "/customer/dashboard", 
            "user_type": "customer"
        }, status=200)
    else:
        return Response({
            "error": "Invalid user type"
        }, status=400)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_orders_redirect(request):
    """Redirect to appropriate orders page based on user type"""
    user = request.user
    
    if user.user_type == 'seller':
        return Response({
            "redirect_to": "/orders/seller",
            "user_type": "seller"
        }, status=200)
    elif user.user_type == 'customer':
        return Response({
            "redirect_to": "/orders/user", 
            "user_type": "customer"
        }, status=200)
    else:
        return Response({
            "error": "Invalid user type"
        }, status=400)

# {
#     "username":"arish",
#     "email":"someome@gmail.com",
#     "password":"Arish@2004",
#     "phone_number":"9980987989",
#     "first_name":"some",
#     "last_name":"one"

# }
