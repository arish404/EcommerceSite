import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Toaster } from 'react-hot-toast';
import Navbar from './common/Navbar';
import ProtectedRoute from './common/ProtectedRoute';
import { isAuthenticated } from './auth/logoutHelper';

const LoginForm = lazy(() => import('./auth/LoginForm'));
const RegisterForm = lazy(() => import('./auth/RegisterForm'));
const ProductList = lazy(() => import('./products/ProductList'));
const Shop = lazy(() => import('./products/Shop'));
const AddProduct = lazy(() => import('./products/AddProduct'));
const AddVariant = lazy(() => import('./products/AddVariant'));
const Cart = lazy(() => import('./cart/Cart'));
const AddToCartButton = lazy(() => import('./cart/AddToCartButton'));
const Checkout = lazy(() => import('./checkout/Checkout'));
const OrderList = lazy(() => import('./orders/OrderList'));
const PlaceOrder = lazy(() => import('./orders/PlaceOrder'));
const UpdateOrderStatus = lazy(() => import('./orders/UpdateOrderStatus'));
const SimulatePayment = lazy(() => import('./orders/SimulatePayment'));
const SellerProfile = lazy(() => import('./seller/SellerProfile'));
const CreateSellerProfile = lazy(() => import('./seller/CreateSellerProfile'));
const CustomerProfile = lazy(() => import('./customer/CustomerProfile'));
const CustomerDashboard = lazy(() => import('./customer/CustomerDashboard'));
const SellerDashboard = lazy(() => import('./seller/SellerDashboard'));
const ProtectedMessage = lazy(() => import('./common/ProtectedMessage'));
const About = lazy(() => import('./common/About'));
const FAQs = lazy(() => import('./common/FAQs'));
const Contact = lazy(() => import('./common/Contact'));
const AppDiagnostics = lazy(() => import('./common/AppDiagnostics'));

function AppRoutes() {
  const location = useLocation();
  const hideNavbar = ["/login", "/register"].includes(location.pathname) || !isAuthenticated();
  const userType = localStorage.getItem("user_type");
  return (
    <>
      {!hideNavbar && <Navbar />}
      <Suspense fallback={<div>Loading...</div>}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={
            isAuthenticated() ? <Navigate to="/dashboard" replace /> : <LoginForm />
          } />
          <Route path="/register" element={
            isAuthenticated() ? <Navigate to="/dashboard" replace /> : <RegisterForm />
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              {userType === "seller" ? <Navigate to="/seller/dashboard" replace /> : 
              userType === "customer" ? <Navigate to="/customer/dashboard" replace /> : 
              <Navigate to="/login" replace />}
            </ProtectedRoute>
          } />

          {/* Products */}
          <Route path="/products" element={<ProductList />} />
          
          {/* Shop */}
          <Route path="/shop" element={<Shop />} />
          <Route path="/products/add" element={
            <ProtectedRoute>
              {userType === "seller" ? <AddProduct /> : <Navigate to="/login" replace />}
            </ProtectedRoute>
          } />
          <Route path="/variants/add" element={
            <ProtectedRoute>
              {userType === "seller" ? <AddVariant /> : <Navigate to="/login" replace />}
            </ProtectedRoute>
          } />

          {/* Seller */}
          <Route path="/seller/profile/create" element={
            <ProtectedRoute>
              <CreateSellerProfile />
            </ProtectedRoute>
          } />
          <Route path="/seller/profile" element={
            <ProtectedRoute>
              <SellerProfile />
            </ProtectedRoute>
          } />

          {/* Customer */}
          <Route path="/customer/profile" element={
            <ProtectedRoute>
              <CustomerProfile />
            </ProtectedRoute>
          } />
          <Route path="/customer/dashboard" element={
            <ProtectedRoute>
              <CustomerDashboard />
            </ProtectedRoute>
          } />

          {/* Seller */}
          <Route path="/seller/dashboard" element={
            <ProtectedRoute>
              <SellerDashboard />
            </ProtectedRoute>
          } />

          {/* Cart - Redirect to profile with cart tab */}
          <Route path="/cart" element={
            <ProtectedRoute>
              {userType === "seller" ? <Navigate to="/seller/profile?tab=cart" replace /> : 
              userType === "customer" ? <Navigate to="/customer/profile?tab=cart" replace /> : 
              <Navigate to="/login" replace />}
            </ProtectedRoute>
          } />
          <Route path="/cart/add" element={
            <ProtectedRoute>
              <AddToCartButton variantId={1} />
            </ProtectedRoute>
          } />
          <Route path="/cart/remove/:itemId" element={
            <ProtectedRoute>
              {userType === "seller" ? <Navigate to="/seller/profile?tab=cart" replace /> : 
              userType === "customer" ? <Navigate to="/customer/profile?tab=cart" replace /> : 
              <Navigate to="/login" replace />}
            </ProtectedRoute>
          } />

          {/* Checkout */}
          <Route path="/checkout" element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          } />

          {/* Orders - Redirect to profile with orders tab */}
          <Route path="/orders/place" element={
            <ProtectedRoute>
              <PlaceOrder />
            </ProtectedRoute>
          } />
          <Route path="/orders/user" element={
            <ProtectedRoute>
              {userType === "customer" ? <Navigate to="/customer/profile?tab=orders" replace /> : <Navigate to="/login" replace />}
            </ProtectedRoute>
          } />
          <Route path="/orders/seller" element={
            <ProtectedRoute>
              {userType === "seller" ? <Navigate to="/seller/profile?tab=orders" replace /> : <Navigate to="/login" replace />}
            </ProtectedRoute>
          } />
          <Route path="/orders" element={
            <ProtectedRoute>
              {userType === "seller" ? <Navigate to="/seller/profile?tab=orders" replace /> : 
              userType === "customer" ? <Navigate to="/customer/profile?tab=orders" replace /> : 
              <Navigate to="/login" replace />}
            </ProtectedRoute>
          } />
          <Route path="/orders/:orderId/pay" element={
            <ProtectedRoute>
              <SimulatePayment />
            </ProtectedRoute>
          } />
          <Route path="/orders/:orderId/status" element={
            <ProtectedRoute>
              <UpdateOrderStatus />
            </ProtectedRoute>
          } />

          {/* Protected */}
          <Route path="/protected" element={
            <ProtectedRoute>
              <ProtectedMessage />
            </ProtectedRoute>
          } />

          {/* Public Pages */}
          <Route path="/about" element={<About />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/diagnostics" element={<AppDiagnostics />} />
        </Routes>
      </Suspense>
    </>
  );
}

function App() {
  return (
    <div className="bg-base min-h-screen text-gray-800">
      <Router>
        <AppRoutes />
      </Router>
      <Toaster />
    </div>
  );
}

export default App;
