import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function ProductCard({ product, adminWhatsApp = "917013831801" }) {
  const { addToCart } = useCart();
  // Backward compatibility: convert old single image to array
  const productImages = product.images || (product.image ? [product.image] : []);

  // Backward compatibility: default to Free Size for old products
  const productSizes = product.sizes || ["Free Size"];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  // Premium 3D Tilt State
  const cardRef = useRef(null);
  const [tiltStyle, setTiltStyle] = useState({});

  // Reset image index when product changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [product.id]);

  // Minimum swipe distance (in px)
  const minSwipeDistance = 50;

  const handleWhatsAppPurchase = () => {
    const productName = product.name || "Product";
    const productPrice = product.price || 0;
    const productId = product.id || Date.now();

    const productUrl = `${window.location.origin}${window.location.pathname}#product-${productId}`;

    const message = `Hello! I'm interested in buying this product:\n\n` +
      `🛍️ *Product:* ${productName}\n` +
      `📂 *Category:* ${product.category || "General"}\n` +
      `💰 *Price:* ₹${productPrice}\n` +
      `📏 *Available Sizes:* ${productSizes.join(", ")}\n` +
      `🔗 *Product Link:* ${productUrl}\n\n` +
      `Please let me know if this product is available and how to proceed with the purchase.`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${adminWhatsApp}?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');
  };

  const goToNextImage = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex === productImages.length - 1 ? 0 : prevIndex + 1
    );
  };

  const goToPreviousImage = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex === 0 ? productImages.length - 1 : prevIndex - 1
    );
  };

  const goToImage = (index) => {
    setCurrentImageIndex(index);
  };

  // Touch event handlers for swipe
  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      goToNextImage();
    } else if (isRightSwipe) {
      goToPreviousImage();
    }
  };

  // Premium 3D mouse tracking tilt
  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calculate rotation (max 8 degrees for subtlety)
    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02) translateY(-4px)`,
      transition: 'none',
      boxShadow: '0 20px 40px rgba(102, 51, 153, 0.15)'
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1) translateY(0)',
      transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)'
    });
  };

  const hasMultipleImages = productImages.length > 1;

  const [imageLoaded, setImageLoaded] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultSize = productSizes[0] || 'Free Size';
    addToCart(product, defaultSize);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div
      className="product-card"
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={tiltStyle}
    >
      <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
        {productImages.length > 0 && (
          <div
            className="product-image carousel-container"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            <img
              src={productImages[currentImageIndex]}
              alt={`${product.name} ${currentImageIndex + 1}`}
              className={`carousel-image ${imageLoaded ? 'img-loaded' : 'img-lazy-loading'}`}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
            />

            {product.category && (
              <span className="product-category-label">{product.category}</span>
            )}

            {hasMultipleImages && (
              <>
                <button
                  className="carousel-nav-btn carousel-prev"
                  onClick={goToPreviousImage}
                  aria-label="Previous image"
                >
                  ◀
                </button>
                <button
                  className="carousel-nav-btn carousel-next"
                  onClick={goToNextImage}
                  aria-label="Next image"
                >
                  ▶
                </button>

                <div className="carousel-dots">
                  {productImages.map((_, index) => (
                    <button
                      key={index}
                      className={`carousel-dot ${index === currentImageIndex ? 'active' : ''}`}
                      onClick={() => goToImage(index)}
                      aria-label={`Go to image ${index + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </Link>
      <div className="product-info">
        <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <h3>{product.name}</h3>
        </Link>

        {/* Sizes Display */}
        <div className="product-sizes-badges">
          {productSizes.map(size => (
            <span key={size} className="size-badge">{size}</span>
          ))}
        </div>

        {product.description && (
          <p className="product-desc">{product.description}</p>
        )}
        <div className="product-card-price-container">
          <span className="product-price">₹{product.discountedPrice || product.price}</span>
          {(product.discountPercent > 0 || product.originalPrice > product.price) && (
            <span className="product-original-price" style={{ textDecoration: 'line-through', color: '#999', fontSize: '0.9em', marginLeft: '5px' }}>
              ₹{product.originalPrice}
            </span>
          )}
          {product.discountPercent > 0 && (
            <span className="product-discount-badge" style={{ color: '#ff905a', fontSize: '0.8em', marginLeft: '5px' }}>
              ({product.discountPercent}% OFF)
            </span>
          )}
        </div>
        <button
          onClick={handleAddToCart}
          className={`btn-add-cart ${addedFeedback ? 'btn-add-cart-success' : ''}`}
        >
          {addedFeedback ? '✓ Added to Cart' : 'Add to Cart'}
        </button>
        <button
          onClick={handleWhatsAppPurchase}
          className="btn-whatsapp"
        >
          💬 Buy via WhatsApp
        </button>
      </div>
    </div >
  );
}

export default ProductCard;
