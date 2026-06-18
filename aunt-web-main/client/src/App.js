import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import ChatBot from "./components/ChatBot.js"; // 💬 AI Chatbot
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import Account from "./pages/Account";
import Admin from "./pages/Admin";
import CustomerLogin from "./pages/CustomerLogin";
import Home from "./pages/Home";
import Login from "./pages/Login";
import MyOrders from "./pages/MyOrders";
import ProductDetails from "./pages/ProductDetails";
import Register from "./pages/Register";
import { subscribeToProducts } from "./utils/firebaseDB";

const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const OrderDetails = lazy(() => import("./pages/OrderDetails"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));
const RefundPolicy = lazy(() => import("./pages/RefundPolicy"));
const ShippingPolicy = lazy(() => import("./pages/ShippingPolicy"));
const ContactUs = lazy(() => import("./pages/ContactUs"));

function App() {
  const adminWhatsApp = process.env.REACT_APP_ADMIN_WHATSAPP || "917013831801";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem("adminToken");
  });

  // Subscribe to Firebase products in real-time
  useEffect(() => {
    try {
      // Subscribe to real-time product updates from Firebase
      const unsubscribe = subscribeToProducts((firebaseProducts) => {
        if (firebaseProducts && firebaseProducts.length > 0) {
          setProducts(firebaseProducts);
        } else {
          // Fallback to default products if Firebase is empty
          const defaultProducts = [
            {
              id: 1,
              name: "Elegant Saree",
              price: 1500,
              category: "Sarees",
              image: "https://via.placeholder.com/300x400/FF6B9D/FFFFFF?text=Saree",
              description: "Beautiful traditional saree"
            },
            {
              id: 2,
              name: "Stylish Kurtis",
              price: 999,
              category: "Kurtis",
              image: "https://via.placeholder.com/300x400/4ECDC4/FFFFFF?text=Kurtis",
              description: "Comfortable and trendy kurtis"
            },
            {
              id: 3,
              name: "Designer Dress",
              price: 1999,
              category: "Dresses",
              image: "https://via.placeholder.com/300x400/95E1D3/FFFFFF?text=Dress",
              description: "Elegant designer dress"
            },
          ];
          setProducts(defaultProducts);
        }
        setLoading(false);
      });

      // Cleanup subscription on unmount
      return () => unsubscribe();
    } catch (error) {
      console.error('Error loading products from Firebase:', error);
      setLoading(false);
    }
  }, []);

  // Update authentication state (on mount and when storage changes in another tab)
  useEffect(() => {
    const checkAuth = () => setIsAuthenticated(!!localStorage.getItem("adminToken"));
    checkAuth();
    window.addEventListener("storage", checkAuth);
    return () => window.removeEventListener("storage", checkAuth);
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const AdminProtected = ({ children }) => {
    const adminToken = localStorage.getItem("adminToken");
    if (!adminToken) {
      return <Navigate to="/admin-login" replace />;
    }
    return children;
  };

  return (
    <AuthProvider>
    <Router>
      <Routes>
        <Route
          path="/"
          element={<Home products={products} isAdmin={isAuthenticated} loading={loading} adminWhatsApp={adminWhatsApp} />}
        />
        <Route
          path="/product/:id"
          element={<ProductDetails products={products} loading={loading} adminWhatsApp={adminWhatsApp} />}
        />
        {/* Customer auth routes */}
        <Route path="/login" element={<CustomerLogin />} />
        <Route path="/register" element={<Register />} />

        {/* Legal & contact pages */}
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/shipping-policy" element={<ShippingPolicy />} />
        <Route path="/contact-us" element={<ContactUs />} />

        {/* Admin login kept at /admin-login for clarity */}
        <Route
          path="/admin-login"
          element={
            isAuthenticated ? (
              <Navigate to="/admin" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/admin"
          element={
            <AdminProtected>
              <Admin products={products} setProducts={setProducts} onLogout={handleLogout} />
            </AdminProtected>
          }
        />
        <Route
          path="/cart"
          element={
            <Suspense fallback={<div className="cart-page" style={{ padding: '3rem', textAlign: 'center' }}>Loading cart...</div>}>
              <Cart isAdmin={isAuthenticated} />
            </Suspense>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Suspense fallback={<div className="cart-page" style={{ padding: '3rem', textAlign: 'center' }}>Loading...</div>}>
                <Checkout isAdmin={isAuthenticated} />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route
          path="/order-success"
          element={
            <Suspense fallback={<div className="order-page" style={{ padding: '3rem', textAlign: 'center' }}>Loading...</div>}>
              <OrderSuccess isAdmin={isAuthenticated} />
            </Suspense>
          }
        />
        <Route
          path="/order/:orderId"
          element={
            <Suspense fallback={<div className="order-page" style={{ padding: '3rem', textAlign: 'center' }}>Loading...</div>}>
              <OrderDetails isAdmin={isAuthenticated} />
            </Suspense>
          }
        />

        {/* Protected account routes */}
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          }
        />
        <Route
          path="/account/orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />
      </Routes>

      {/* 💜 AI Chatbot — floats on every page, receives live product data */}
      <ChatBot products={products} />
      <Footer />
    </Router>
    </AuthProvider>
  );
}

export default App;
