import { useEffect, useState } from "react";
import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import ChatBot from "./components/ChatBot"; // 💬 AI Chatbot
import Admin from "./pages/Admin";
import Home from "./pages/Home";
import Login from "./pages/Login";
import ProductDetails from "./pages/ProductDetails";
import { subscribeToProducts } from "./utils/firebaseDB";

function App() {
  // Admin WhatsApp number (Indian number: 91 + 7013831801)
  const adminWhatsApp = "917013831801"; // ✅ Your WhatsApp number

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

  // Update authentication state when localStorage changes
  useEffect(() => {
    const checkAuth = () => {
      const adminToken = localStorage.getItem("adminToken");
      setIsAuthenticated(!!adminToken);
    };

    // Check on mount and when storage changes
    checkAuth();
    window.addEventListener('storage', checkAuth);

    // Also check periodically (for same-tab logout)
    const interval = setInterval(checkAuth, 1000);

    return () => {
      window.removeEventListener('storage', checkAuth);
      clearInterval(interval);
    };
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const ProtectedRoute = ({ children }) => {
    const adminToken = localStorage.getItem("adminToken");
    if (!adminToken) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  // Show loading state while products are loading
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '1.2rem',
        color: '#663399',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid #E6C7E6',
          borderTop: '4px solid #663399',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p>Loading products...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={<Home products={products} isAdmin={isAuthenticated} adminWhatsApp={adminWhatsApp} />}
        />
        <Route
          path="/product/:id"
          element={<ProductDetails products={products} adminWhatsApp={adminWhatsApp} />}
        />
        <Route
          path="/login"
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
            <ProtectedRoute>
              <Admin products={products} setProducts={setProducts} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
      </Routes>

      {/* 💜 AI Chatbot — floats on every page, receives live product data */}
      <ChatBot products={products} />

    </Router>
  );
}

export default App;
