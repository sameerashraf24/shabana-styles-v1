export const PRODUCTS = [
    {
        id: 1,
        name: "Elegant Saree",
        brand: "Shabana Styles",
        price: 1500,
        originalPrice: 2500,
        discountPercentage: 40,
        rating: 4.5,
        ratingCount: 120,
        availableColors: [
            { name: "Pink", hex: "#FF6B9D" },
            { name: "Blue", hex: "#4ECDC4" }
        ],
        availableSizes: ["Free Size"],
        images: {
            "Pink": [
                "https://via.placeholder.com/600x800/FF6B9D/FFFFFF?text=Saree+Pink+1",
                "https://via.placeholder.com/600x800/FF8BB0/FFFFFF?text=Saree+Pink+2",
                "https://via.placeholder.com/600x800/FFA5C3/FFFFFF?text=Saree+Pink+3"
            ],
            "Blue": [
                "https://via.placeholder.com/600x800/4ECDC4/FFFFFF?text=Saree+Blue+1",
                "https://via.placeholder.com/600x800/6ADFD7/FFFFFF?text=Saree+Blue+2"
            ]
        },
        // Default image if no color selected or for listing
        image: "https://via.placeholder.com/600x800/FF6B9D/FFFFFF?text=Saree+Main",
        description: "A beautiful traditional saree perfect for weddings and festive occasions. The intricate design and soft fabric make it a must-have in your wardrobe.",
        fabric: "Silk Blend",
        fit: "Regular",
        careInstructions: "Dry Clean Only",
        category: "Sarees"
    },
    {
        id: 2,
        name: "Stylish Kurtis",
        brand: "Shabana Styles",
        price: 999,
        originalPrice: 1499,
        discountPercentage: 33,
        rating: 4.2,
        ratingCount: 85,
        availableColors: [
            { name: "Green", hex: "#4ECDC4" },
            { name: "Yellow", hex: "#FFE66D" }
        ],
        availableSizes: ["S", "M", "L", "XL", "XXL"],
        images: {
            "Green": [
                "https://via.placeholder.com/600x800/4ECDC4/FFFFFF?text=Kurti+Green+1",
                "https://via.placeholder.com/600x800/6ADFD7/FFFFFF?text=Kurti+Green+2"
            ],
            "Yellow": [
                "https://via.placeholder.com/600x800/FFE66D/FFFFFF?text=Kurti+Yellow+1",
                "https://via.placeholder.com/600x800/FFF0A0/FFFFFF?text=Kurti+Yellow+2"
            ]
        },
        image: "https://via.placeholder.com/600x800/4ECDC4/FFFFFF?text=Kurti+Main",
        description: "Stay trendy and comfortable with our stylish kurtis. Made from breathable cotton fabric, these are perfect for daily wear.",
        fabric: "Cotton",
        fit: "Straight",
        careInstructions: "Machine Wash Cold",
        category: "Kurtis"
    },
    {
        id: 3,
        name: "Designer Dress",
        brand: "Shabana Styles",
        price: 1999,
        originalPrice: 3999,
        discountPercentage: 50,
        rating: 4.8,
        ratingCount: 200,
        availableColors: [
            { name: "Teal", hex: "#95E1D3" },
            { name: "Red", hex: "#FF6B6B" }
        ],
        availableSizes: ["S", "M", "L", "XL"],
        images: {
            "Teal": [
                "https://via.placeholder.com/600x800/95E1D3/FFFFFF?text=Dress+Teal+1",
                "https://via.placeholder.com/600x800/B2EBE0/FFFFFF?text=Dress+Teal+2"
            ],
            "Red": [
                "https://via.placeholder.com/600x800/FF6B6B/FFFFFF?text=Dress+Red+1",
                "https://via.placeholder.com/600x800/FF8E8E/FFFFFF?text=Dress+Red+2"
            ]
        },
        image: "https://via.placeholder.com/600x800/95E1D3/FFFFFF?text=Dress+Main",
        description: "Turn heads with this elegant designer dress. Featuring a modern cut and premium fabric, it's ideal for parties and evening events.",
        fabric: "Georgette",
        fit: "Fit and Flare",
        careInstructions: "Hand Wash Gently",
        category: "Dresses"
    }
];

export const getProductById = (id) => {
    return PRODUCTS.find(product => product.id === parseInt(id));
};

export const getSimilarProducts = (currentProductId, category) => {
    return PRODUCTS.filter(product => product.id !== parseInt(currentProductId) && product.category === category);
};
