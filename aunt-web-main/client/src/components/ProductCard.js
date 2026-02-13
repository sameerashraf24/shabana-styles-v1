function ProductCard({ product, adminWhatsApp = "917013831801" }) {
  const handleWhatsAppPurchase = () => {
    const productName = product.name || "Product";
    const productPrice = product.price || 0;
    const productId = product.id || Date.now();
    
    const productUrl = `${window.location.origin}${window.location.pathname}#product-${productId}`;
    
    const message = `Hello! I'm interested in buying this product:\n\n` +
      `🛍️ *Product:* ${productName}\n` +
      `📂 *Category:* ${product.category || "General"}\n` +
      `💰 *Price:* ₹${productPrice}\n` +
      `🔗 *Product Link:* ${productUrl}\n\n` +
      `Please let me know if this product is available and how to proceed with the purchase.`;
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${adminWhatsApp}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="product-card">
      {product.image && (
        <div className="product-image">
          <img src={product.image} alt={product.name} />
          {product.category && (
            <span className="product-category-label">{product.category}</span>
          )}
        </div>
      )}
      <div className="product-info">
        <h3>{product.name}</h3>
        {product.description && (
          <p className="product-desc">{product.description}</p>
        )}
        <p className="product-price">₹{product.price}</p>
        <button 
          onClick={handleWhatsAppPurchase}
          className="btn-whatsapp"
        >
          💬 Buy via WhatsApp
        </button>
      </div>
    </div>
  );
}

export default ProductCard;
