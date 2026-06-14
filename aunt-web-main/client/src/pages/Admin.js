import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminOrders from "../components/AdminOrders";
import { addProductToFirebase, deleteProductFromFirebase, updateProductInFirebase } from '../utils/firebaseDB';
import "../styles/AdminOrders.css";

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
  const [originalPrice, setOriginalPrice] = useState("");
  const [discountPercent, setDiscountPercent] = useState("0");
  const [discountedPrice, setDiscountedPrice] = useState("0"); // Calculated automatically
  const [category, setCategory] = useState(categories[0]);
  const [description, setDescription] = useState("");
  const [fabric, setFabric] = useState("");
  const [fit, setFit] = useState("");
  const [imagePreviews, setImagePreviews] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]); // New state for sizes
  const [editingId, setEditingId] = useState(null);
  const [adminEmail, setAdminEmail] = useState("");
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("products");

  // Calculate discounted price whenever originalPrice or discountPercent changes
  useEffect(() => {
    const original = parseFloat(originalPrice) || 0;
    const discount = parseFloat(discountPercent) || 0;

    if (original > 0) {
      const calculated = original - (original * discount / 100);
      setDiscountedPrice(Math.round(calculated)); // Round to nearest integer for cleaner display
    } else {
      setDiscountedPrice(0);
    }
  }, [originalPrice, discountPercent]);

  const allSizes = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];
  const MAX_IMAGES = 5;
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

  // Handle multiple image file uploads from local storage (mobile/PC)
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);

    if (files.length === 0) return;

    // Check if adding new images would exceed max limit
    if (imagePreviews.length + files.length > MAX_IMAGES) {
      setError(`You can only upload up to ${MAX_IMAGES} images per product`);
      return;
    }

    const newPreviews = [];
    let filesProcessed = 0;

    files.forEach((file) => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError("Please select only image files (JPG, PNG, etc.)");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("Each image size should be less than 5MB");
        return;
      }

      // Create preview using FileReader
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result);
        filesProcessed++;

        // Once all files are processed, update state
        if (filesProcessed === files.length) {
          setImagePreviews(prev => [...prev, ...newPreviews]);
          setError("");
        }
      };
      reader.onerror = () => {
        setError("Error reading image file");
      };
      reader.readAsDataURL(file);
    });
  };

  // Handle size selection toggle
  const toggleSize = (size) => {
    setSelectedSizes(prev =>
      prev.includes(size)
        ? prev.filter(s => s !== size)
        : [...prev, size]
    );
  };

  // Remove a specific image from the previews
  const handleRemoveImage = (indexToRemove) => {
    setImagePreviews(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  // Move image up in order
  const handleMoveImageUp = (index) => {
    if (index === 0) return;
    setImagePreviews(prev => {
      const newPreviews = [...prev];
      [newPreviews[index - 1], newPreviews[index]] = [newPreviews[index], newPreviews[index - 1]];
      return newPreviews;
    });
  };

  // Move image down in order
  const handleMoveImageDown = (index) => {
    if (index === imagePreviews.length - 1) return;
    setImagePreviews(prev => {
      const newPreviews = [...prev];
      [newPreviews[index], newPreviews[index + 1]] = [newPreviews[index + 1], newPreviews[index]];
      return newPreviews;
    });
  };

  const resetForm = () => {
    setName("");
    setOriginalPrice("");
    setDiscountPercent("0");
    setDiscountedPrice("0");
    setCategory(categories[0]);
    setDescription("");
    setFabric("");
    setFit("");
    setImagePreviews([]);
    setSelectedSizes([]); // Clear sizes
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

    if (!originalPrice || Number(originalPrice) <= 0) {
      setError("Please enter a valid original price");
      return;
    }

    if (imagePreviews.length === 0) {
      setError("Please upload at least one product image");
      return;
    }

    if (selectedSizes.length === 0) {
      setError("Please select at least one available size");
      return;
    }

    const finalPrice = Number(discountedPrice);

    const productData = {
      id: editingId || Date.now(),
      name: name.trim(),
      originalPrice: Number(originalPrice),
      discountPercent: Number(discountPercent),
      discountedPrice: finalPrice,
      price: finalPrice, // Keep 'price' as the selling price for compatibility
      category: category,
      description: description.trim(),
      fabric: fabric.trim(),
      fit: fit.trim(),
      images: imagePreviews, // Store array of base64 images
      sizes: selectedSizes, // Store array of selected sizes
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
    // Backward compatibility: if originalPrice missing, assume it was the price
    setOriginalPrice(product.originalPrice ? product.originalPrice.toString() : (product.price ? product.price.toString() : "0"));
    setDiscountPercent(product.discountPercent ? product.discountPercent.toString() : "0");
    // Discounted price will be calculated automatically by useEffect

    setCategory(product.category || categories[0]);
    setDescription(product.description || "");
    setFabric(product.fabric || "");
    setFit(product.fit || "");

    // Backward compatibility: convert old single image to array
    const productImages = product.images || (product.image ? [product.image] : []);
    setImagePreviews(productImages);

    // Backward compatibility: default to Free Size for old products
    const productSizes = product.sizes || ["Free Size"];
    setSelectedSizes(productSizes);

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

      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          Products
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Orders
        </button>
      </div>

      {activeTab === 'orders' ? (
        <AdminOrders />
      ) : (
      <>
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
              <label>Original Price (₹) *</label>
              <input
                type="number"
                placeholder="Enter MRP"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                required
                min="0"
                step="0.01"
              />
            </div>
            <div className="form-group">
              <label>Discount (%) *</label>
              <input
                type="number"
                placeholder="0"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                required
                min="0"
                max="100"
              />
            </div>
            <div className="form-group">
              <label>Final Price (Auto)</label>
              <input
                type="text"
                value={`₹ ${discountedPrice}`}
                disabled
                style={{ backgroundColor: '#f0f0f0', fontWeight: 'bold', color: '#03a685' }}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Fabric</label>
              <input
                type="text"
                placeholder="e.g. Cotton, Silk"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Fit</label>
              <input
                type="text"
                placeholder="e.g. Regular, Slim"
                value={fit}
                onChange={(e) => setFit(e.target.value)}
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
            <label>Available Sizes * (Select at least one)</label>
            <div className="size-chips-container">
              {allSizes.map(size => (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleSize(size)}
                  className={`size-chip-btn ${selectedSizes.includes(size) ? 'active' : ''}`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Product Images * (Up to {MAX_IMAGES})</label>
            <div className="image-upload-section-multi">
              {imagePreviews.length > 0 ? (
                <div className="image-previews-grid">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="image-preview-item">
                      <img src={preview} alt={`Preview ${index + 1}`} className="image-preview-thumb" loading="lazy" />
                      {index === 0 && (
                        <span className="primary-image-badge">Primary</span>
                      )}
                      <div className="image-preview-controls">
                        <button
                          type="button"
                          onClick={() => handleMoveImageUp(index)}
                          className="reorder-btn"
                          disabled={index === 0}
                          title="Move up"
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveImageDown(index)}
                          className="reorder-btn"
                          disabled={index === imagePreviews.length - 1}
                          title="Move down"
                        >
                          ▼
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="remove-image-btn-small"
                          title="Remove image"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="image-placeholder">
                  <span>📷</span>
                  <p>No images selected</p>
                  <p className="placeholder-hint">Upload from your device</p>
                </div>
              )}

              <div className="image-upload-controls">
                {imagePreviews.length < MAX_IMAGES && (
                  <label className="upload-label">
                    📁 {imagePreviews.length > 0 ? 'Add More Images' : 'Choose Images from Device'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                )}
                <p className="upload-hint">
                  {imagePreviews.length}/{MAX_IMAGES} images • Supports: JPG, PNG, WebP (Max: 5MB each)
                </p>
                <p className="upload-hint-mobile">
                  📱 Works on mobile and PC • First image is the primary thumbnail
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
                  <img src={(product.images && product.images[0]) || product.image || "https://via.placeholder.com/200"} alt={product.name} loading="lazy" />
                  <span className="product-category-badge">{product.category}</span>
                  {product.images && product.images.length > 1 && (
                    <span className="image-count-badge">📷 {product.images.length}</span>
                  )}
                </div>
                <div className="product-details">
                  <h4>{product.name}</h4>
                  <p className="product-price">
                    ₹{product.discountedPrice || product.price}
                    {product.discountPercent > 0 && (
                      <span style={{ textDecoration: 'line-through', color: '#999', fontSize: '0.9em', marginLeft: '5px' }}>
                        ₹{product.originalPrice}
                      </span>
                    )}
                  </p>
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
      </>
      )}
    </div>
  );
}

export default Admin;
