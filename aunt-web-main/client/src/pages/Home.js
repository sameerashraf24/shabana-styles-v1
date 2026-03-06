import { useState } from "react";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import ProductCardSkeleton from "../components/ProductCardSkeleton";

function Home({ products, isAdmin, loading, adminWhatsApp = "917013831801" }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  // Get unique categories
  const categories = ["All", ...new Set(products.map(p => p.category).filter(Boolean))];

  // Handle search
  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  // Filter products by category and search term
  const filteredProducts = products.filter(product => {
    // Filter by category
    const categoryMatch = selectedCategory === "All" || product.category === selectedCategory;

    // Filter by search term (search in name, description, and category)
    const searchLower = searchTerm.toLowerCase();
    const searchMatch = searchTerm === "" ||
      product.name.toLowerCase().includes(searchLower) ||
      (product.description && product.description.toLowerCase().includes(searchLower)) ||
      (product.category && product.category.toLowerCase().includes(searchLower));

    return categoryMatch && searchMatch;
  });

  return (
    <>
      <Navbar isAdmin={isAdmin} onSearch={handleSearch} />
      <div className="home-container">
        <div className="hero-section animate-fade-up">
          <h1>Welcome to shabana styles ✨</h1>
          <p>Discover the latest fashion trends</p>
        </div>

        <div className="category-filter-section animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <h3>Shop by Category</h3>
          <div className="category-buttons">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="products-section animate-fade-up" style={{ animationDelay: '0.2s' }}>
          <h2 className="section-title">
            {searchTerm ? `Search Results for "${searchTerm}"` :
              (selectedCategory === "All" ? "All Products" : selectedCategory)}
            <span className="product-count">({loading ? "..." : filteredProducts.length})</span>
          </h2>

          <div className="products-grid">
            {loading ? (
              // Show 8 skeletons while loading
              Array(8).fill(0).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))
            ) : filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  adminWhatsApp={adminWhatsApp}
                />
              ))
            ) : (
              <p className="no-products">
                {searchTerm ? `No products found matching "${searchTerm}"` : "No products found in this category."}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default Home;
