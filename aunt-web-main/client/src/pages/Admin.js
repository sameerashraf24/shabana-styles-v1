import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addProductToFirebase, deleteProductFromFirebase, updateProductInFirebase } from '../utils/firebaseDB';

function Admin({ setProducts, products, onLogout }) {
  // Categories for clothes
  const categories = [
    "Sarees",
    "Kurtis",
    "Dresses",
    "Lehengas",
    "Suits",
    "Tops",
    "Bottoms",
    "Accessories",
    "Traditional",
    "Western",
    "Casual",
    "Party Wear",
    "mens wear"
  ];

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [adminEmail, setAdminEmail] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    // Check if admin is logged in
    const adminToken = localStorage.getItem("adminToken");
    if (!adminToken) {
      navigate("/login");
      return;
    }

    const adminData = JSON.parse(adminToken);
    setAdminEmail(adminData.email);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("isAdmin");
    if (onLogout) {
      onLogout(); // Update parent state
    }
    navigate("/"); // Navigate to home page (user interface)
  };

  // Handle image file upload from local storage (mobile/PC)
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError("Please select an image file (JPG, PNG, etc.)");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size should be less than 5MB");
        return;
      }

      setImageFile(file);
      setError("");

      // Create preview using FileReader
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result); // Base64 encoded image
      };
      reader.onerror = () => {
        setError("Error reading image file");
      };
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setName("");
    setPrice("");
    setCategory(categories[0]);
    setDescription("");
    setImageFile(null);
    setImagePreview("");
    setEditingId(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!name.trim()) {
      setError("Product name is required");
      return;
    }

    if (!price || Number(price) <= 0) {
      setError("Please enter a valid price");
      return;
    }

    if (!imagePreview) {
      setError("Please upload a product image");
      return;
    }

    const productData = {
      id: editingId || Date.now(),
      name: name.trim(),
      price: Number(price),
      category: category,
      description: description.trim(),
      image: imagePreview, // Store as base64
    };

    if (editingId) {
      setProducts(prev =>
        prev.map(p =>
          p.id === editingId ? productData : p
        )
      );

      try {
        await updateProductInFirebase(editingId, productData);
      } catch (err) {
        console.error('Failed to update product in Firebase:', err);
      }
    } else {
      setProducts(prev => [...prev, productData]);

      try {
        await addProductToFirebase(productData);
      } catch (err) {
        console.error('Failed to add product to Firebase:', err);
      }
    }

    resetForm();
  };

  const handleEdit = (product) => {
    setName(product.name);
    setPrice(product.price.toString());
    setCategory(product.category || categories[0]);
    setDescription(product.description || "");
    setImagePreview(product.image || "");
    setEditingId(product.id);
    setError("");
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      setProducts(prev => prev.filter(p => p.id !== id));

      try {
        await deleteProductFromFirebase(id);
      } catch (err) {
        console.error('Failed to delete product from Firebase:', err);
      }
    }
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div>
          <h2>🛡️ Admin Panel</h2>
          <p className="admin-email">Logged in as: {adminEmail}</p>
        </div>
        <button onClick={handleLogout} className="btn-logout">
          Logout
        </button>
      </div>

      <div className="admin-form-container">
        <h3>{editingId ? "Edit Product" : "Add New Product"}</h3>
        
        <form onSubmit={handleSubmit} className="admin-form">
          <div className="form-row">
            <div className="form-group">
              <label>Product Name *</label>
              <input
                type="text"
                placeholder="Enter product name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Category/Genre *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="category-select"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price (₹) *</label>
              <input
                type="number"
                placeholder="Enter price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                min="0"
                step="0.01"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description (Optional)</label>
            <textarea
              placeholder="Enter product description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Product Image *</label>
            <div className="image-upload-section">
              <div className="image-preview-container">
                {imagePreview ? (
                  <div className="image-preview-wrapper">
                    <img src={imagePreview} alt="Preview" className="image-preview" />
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview("");
                        setImageFile(null);
                      }}
                      className="remove-image-btn"
                      title="Remove image"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div className="image-placeholder">
                    <span>📷</span>
                    <p>No image selected</p>
                    <p className="placeholder-hint">Upload from your device</p>
                  </div>
                )}
              </div>
              
              <div className="image-upload-controls">
                <label className="upload-label">
                  📁 Choose Image from Device
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                    required={!editingId}
                  />
                </label>
                <p className="upload-hint">
                  Supports: JPG, PNG, WebP (Max: 5MB)
                </p>
                <p className="upload-hint-mobile">
                  📱 Works on mobile and PC
                </p>
              </div>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="form-actions">
            <button type="submit" className="btn-submit">
              {editingId ? "Update Product" : "➕ Add Product"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-cancel">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="admin-products-section">
        <h3>Manage Products ({products.length})</h3>
        <div className="category-stats">
          {categories.map(cat => {
            const count = products.filter(p => p.category === cat).length;
            return count > 0 ? (
              <span key={cat} className="category-badge">{cat}: {count}</span>
            ) : null;
          })}
        </div>
        {products.length === 0 ? (
          <p className="no-products">No products yet. Add your first product above!</p>
        ) : (
          <div className="products-list">
            {products.map((product) => (
              <div key={product.id} className="admin-product-card">
                <div className="product-image-wrapper">
                  <img src={product.image || "https://via.placeholder.com/200"} alt={product.name} />
                  <span className="product-category-badge">{product.category}</span>
                </div>
                <div className="product-details">
                  <h4>{product.name}</h4>
                  <p className="product-price">₹{product.price}</p>
                  {product.description && (
                    <p className="product-description">{product.description}</p>
                  )}
                </div>
                <div className="admin-actions">
                  <button onClick={() => handleEdit(product)} className="btn-edit">
                    ✏️ Edit
                  </button>
                  <button onClick={() => handleDelete(product.id)} className="btn-delete">
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;
