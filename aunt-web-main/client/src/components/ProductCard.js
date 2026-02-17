import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function ProductCard({ product, adminWhatsApp = "917013831801" }) {
  // Backward compatibility: convert old single image to array
  const productImages = product.images || (product.image ? [product.image] : []);

  // Backward compatibility: default to Free Size for old products
  const productSizes = product.sizes || ["Free Size"];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  // Reset image index when product changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [product.id]);

  // Minimum swipe distance (in px)
  const minSwipeDistance = 50;

  // ... (rest of helper functions same) ...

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

  const hasMultipleImages = productImages.length > 1;

  return (
    <div className="product-card">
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
              className="carousel-image"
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
