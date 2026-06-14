import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { getProductById, getSimilarProducts } from '../data/products';
import '../styles/ProductDetails.css';

function ProductDetails({ products = [], adminWhatsApp = "917013831801" }) {
    const { addToCart } = useCart();
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [activeColor, setActiveColor] = useState(null);
    const [activeSize, setActiveSize] = useState(null);
    const [selectedImage, setSelectedImage] = useState("");
    const [activeImages, setActiveImages] = useState([]);
    const [similarProducts, setSimilarProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mainImageLoaded, setMainImageLoaded] = useState(false);
    const [loadedThumbnails, setLoadedThumbnails] = useState({});
    const [sizeToast, setSizeToast] = useState(false);
    const [addedFeedback, setAddedFeedback] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0); // Scroll to top on route change
        setLoading(true);

        // Try to find product in the passed dynamic products list first
        // Handle both string and number IDs
        let foundProduct = products.find(p => String(p.id) === String(id));

        // If not found in dynamic list, check static mock data
        if (!foundProduct) {
            foundProduct = getProductById(id);
        }

        if (foundProduct) {
            // Normalize data structure for dynamic products
            let processedImages = foundProduct.images;

            // Handle case where images is a flat array instead of an object keyed by color
            // If it's an array, we treat it as the "Default" set
            if (Array.isArray(processedImages)) {
                processedImages = { "Default": processedImages };
            } else if (!processedImages && foundProduct.image) {
                // Handle case single image string
                processedImages = { "Default": [foundProduct.image] };
            } else if (!processedImages) {
                processedImages = {};
            }

            const normalizedProduct = {
                ...foundProduct,
                // Ensure images is an object we can work with for color mapping
                images: processedImages,
                availableColors: foundProduct.availableColors || [],
                availableSizes: foundProduct.availableSizes || foundProduct.sizes || ["Free Size"],
                brand: foundProduct.brand || "",
                rating: foundProduct.rating || 0,
                ratingCount: foundProduct.ratingCount || 0,

                // Pricing - Strict
                originalPrice: foundProduct.originalPrice || 0,
                discountPercent: foundProduct.discountPercent || 0,
                discountedPrice: foundProduct.discountedPrice || foundProduct.price, // Fallback to 'price' if new field missing

                // Content - Strict (No defaults)
                fabric: foundProduct.fabric || "",
                fit: foundProduct.fit || "",
                careInstructions: foundProduct.careInstructions || "",
                description: foundProduct.description || ""
            };

            setProduct(normalizedProduct);

            // --- Determine Initial Active Images & Selected Image ---
            let initialImages = [];
            let initialColor = null;

            if (normalizedProduct.availableColors && normalizedProduct.availableColors.length > 0) {
                // If colors exist, pick the first one
                initialColor = normalizedProduct.availableColors[0];
                setActiveColor(initialColor);
                initialImages = normalizedProduct.images[initialColor.name] || [];
            } else {
                // No specific colors. Check for "Default" key or just take first available key
                const imageKeys = Object.keys(normalizedProduct.images);
                const firstKey = imageKeys.length > 0 ? imageKeys[0] : "Default";
                initialImages = normalizedProduct.images[firstKey] || [];
                setActiveColor(null);
            }

            // Fallback if still empty
            if (initialImages.length === 0 && normalizedProduct.image) {
                initialImages = [normalizedProduct.image];
            }

            setActiveImages(initialImages);
            setSelectedImage(initialImages[0] || "");

            // --- Similar Products ---
            const similar = products.length > 0
                ? products.filter(p => String(p.id) !== String(id) && p.category === foundProduct.category).slice(0, 4)
                : getSimilarProducts(foundProduct.id, foundProduct.category);

            setSimilarProducts(similar);
        } else {
            console.log("Product not found for ID:", id);
        }

        setLoading(false);
    }, [id, products]);

    const handleColorChange = (color) => {
        setActiveColor(color);
        // Update active images and selected image based on new color
        const newImages = product.images[color.name] || [];
        setActiveImages(newImages);
        if (newImages.length > 0) {
            setSelectedImage(newImages[0]);
        }
    };

    const handleThumbnailClick = (img) => {
        setSelectedImage(img);
        setMainImageLoaded(false); // Reset for new image
    };

    const handleWhatsAppPurchase = () => {
        if (!product) return;

        const productName = product.name;
        const productPrice = product.price;
        const size = activeSize ? activeSize : "Not Selected";
        const color = activeColor ? activeColor.name : "Default";
        const productUrl = window.location.href;

        const message = `Hello! I'm interested in buying this product:\n\n` +
            `🛍️ *Product:* ${productName}\n` +
            `🎨 *Color:* ${color}\n` +
            `📏 *Size:* ${size}\n` +
            `💰 *Price:* ₹${productPrice}\n` +
            `🔗 *Link:* ${productUrl}\n\n` +
            `Please let me know if it's available?`;

        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${adminWhatsApp}?text=${encodedMessage}`;

        window.open(whatsappUrl, '_blank');
    };

    const handleAddToCart = () => {
        if (!product) return;

        if (!activeSize) {
            setSizeToast(true);
            setTimeout(() => setSizeToast(false), 3000);
            return;
        }

        addToCart(product, activeSize);
        setAddedFeedback(true);
        setTimeout(() => setAddedFeedback(false), 1800);
    };

    if (loading) {
        return (
            <div className="product-details-container">
                <div className="product-gallery">
                    <div className="thumbnails-list">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="thumbnail skeleton" style={{ opacity: 1 }}></div>
                        ))}
                    </div>
                    <div className="main-image-container skeleton" style={{ height: '500px', width: '100%' }}></div>
                </div>
                <div className="product-info-section">
                    <div className="skeleton" style={{ width: '120px', height: '16px', marginBottom: '8px' }}></div>
                    <div className="skeleton" style={{ width: '80%', height: '40px', marginBottom: '16px' }}></div>
                    <div className="skeleton" style={{ width: '40%', height: '24px', marginBottom: '24px' }}></div>

                    <div className="price-container">
                        <div className="skeleton" style={{ width: '100px', height: '36px' }}></div>
                    </div>

                    <div className="size-selector" style={{ marginTop: '2rem' }}>
                        <div className="skeleton" style={{ width: '100px', height: '20px', marginBottom: '12px' }}></div>
                        <div className="size-options">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="skeleton" style={{ width: '60px', height: '45px', borderRadius: '50px' }}></div>
                            ))}
                        </div>
                    </div>

                    <div className="action-buttons" style={{ marginTop: '2rem' }}>
                        <div className="skeleton" style={{ width: '100%', height: '55px', borderRadius: '12px' }}></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) return <div style={{ padding: '2rem', textAlign: 'center' }}>Product not found. <Link to="/">Go Home</Link></div>;

    return (
        <>
            {sizeToast && (
                <div className="cart-toast" role="alert">
                    Please select a size
                </div>
            )}
            <div className="product-details-container animate-fade-in">
                {/* Left Section: Images */}
                <div className="product-gallery">
                    <div className="thumbnails-list">
                        {activeImages.map((img, index) => (
                            <img
                                key={index}
                                src={img}
                                alt={`${product.name} thumbnail ${index}`}
                                className={`thumbnail ${selectedImage === img ? 'active' : ''} ${loadedThumbnails[index] ? 'img-loaded' : 'img-lazy-loading'}`}
                                onClick={() => handleThumbnailClick(img)}
                                loading="lazy"
                                onLoad={() => setLoadedThumbnails(prev => ({ ...prev, [index]: true }))}
                            />
                        ))}
                    </div>
                    <div className="main-image-container">
                        <img
                            src={selectedImage}
                            alt={product.name}
                            className={`main-image ${mainImageLoaded ? 'img-loaded' : 'img-lazy-loading'}`}
                            loading="lazy"
                            onLoad={() => setMainImageLoaded(true)}
                        />
                    </div>
                </div>

                {/* Right Section: Product Info */}
                <div className="product-info-section">
                    <div>
                        <div className="brand-name">{product.brand}</div>
                        <h1 className="product-title">{product.name}</h1>
                        <div className="ratings-container">
                            <span className="rating-badge">
                                {product.rating} <span className="rating-star">★</span>
                            </span>
                            <span>| {product.ratingCount} Ratings</span>
                        </div>
                    </div>

                    <div className="price-container">
                        <span className="current-price">₹{product.discountedPrice}</span>
                        {product.discountPercent > 0 && product.originalPrice > 0 && (
                            <>
                                <span className="original-price">₹{product.originalPrice}</span>
                                <span className="discount-tag">({product.discountPercent}% OFF)</span>
                            </>
                        )}
                    </div>

                    <p style={{ color: '#03a685', fontWeight: 'bold', fontSize: '0.9rem' }}>
                        inclusive of all taxes
                    </p>

                    {/* Color Selector */}
                    {product.availableColors && product.availableColors.length > 0 && (
                        <div className="color-selector">
                            <span className="section-label">MORE COLORS</span>
                            <div className="color-options">
                                {product.availableColors.map((color) => (
                                    <div
                                        key={color.name}
                                        className={`color-swatch ${activeColor?.name === color.name ? 'active' : ''}`}
                                        style={{ backgroundColor: color.hex }}
                                        onClick={() => handleColorChange(color)}
                                        title={color.name}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Size Selector */}
                    <div className="size-selector">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="section-label">SELECT SIZE</span>
                            <span style={{ color: '#E91E63', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer' }}>SIZE CHART &gt;</span>
                        </div>

                        <div className="size-options">
                            {product.availableSizes.map((size) => (
                                <button
                                    key={size}
                                    className={`size-btn ${activeSize === size ? 'active' : ''}`}
                                    onClick={() => setActiveSize(size)}
                                >
                                    {size}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="action-buttons">
                        <button
                            className={`btn-add-cart ${addedFeedback ? 'btn-add-cart-success' : ''}`}
                            onClick={handleAddToCart}
                        >
                            {addedFeedback ? '✓ Added to Cart' : 'Add to Cart'}
                        </button>
                        <button className="btn-buy-now" onClick={handleWhatsAppPurchase}>
                            <span>💬</span> Buy via WhatsApp
                        </button>
                    </div>

                    {/* Product Details Sections */}
                    <div className="product-details-extras">
                        {product.description && (
                            <div className="detail-item">
                                <span className="detail-label">Description</span>
                                <span className="detail-value">{product.description}</span>
                            </div>
                        )}
                        {product.fabric && (
                            <div className="detail-item">
                                <span className="detail-label">Fabric</span>
                                <span className="detail-value">{product.fabric}</span>
                            </div>
                        )}
                        {product.fit && (
                            <div className="detail-item">
                                <span className="detail-label">Fit</span>
                                <span className="detail-value">{product.fit}</span>
                            </div>
                        )}
                        {product.careInstructions && (
                            <div className="detail-item">
                                <span className="detail-label">Care</span>
                                <span className="detail-value">{product.careInstructions}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Similar Products */}
            {similarProducts.length > 0 && (
                <div className="similar-products-section">
                    <h2 className="section-title">SIMILAR PRODUCTS</h2>
                    <div className="similar-products-grid">
                        {similarProducts.map(prod => (
                            <ProductCard key={prod.id} product={prod} adminWhatsApp={adminWhatsApp} />
                        ))}
                    </div>
                </div>
            )}
        </>
    );
}

export default ProductDetails;
