
function ProductCardSkeleton() {
    return (
        <div className="product-card">
            <div className="product-image skeleton skeleton-image"></div>
            <div className="product-info">
                <div className="skeleton skeleton-title"></div>
                <div className="product-sizes-badges">
                    <div className="skeleton skeleton-pill"></div>
                    <div className="skeleton skeleton-pill"></div>
                    <div className="skeleton skeleton-pill"></div>
                </div>
                <div className="skeleton skeleton-price"></div>
                <div className="skeleton skeleton-button"></div>
            </div>
        </div>
    );
}

export default ProductCardSkeleton;
