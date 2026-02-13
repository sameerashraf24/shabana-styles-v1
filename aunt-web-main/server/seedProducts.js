const admin = require('./admin');

const db = admin.database();

const sampleProducts = {
  1: {
    id: 1,
    name: 'Elegant Saree',
    price: 1500,
    category: 'Sarees',
    image: 'https://via.placeholder.com/300x400/FF6B9D/FFFFFF?text=Saree',
    description: 'Beautiful traditional saree'
  },
  2: {
    id: 2,
    name: 'Stylish Kurtis',
    price: 999,
    category: 'Kurtis',
    image: 'https://via.placeholder.com/300x400/4ECDC4/FFFFFF?text=Kurtis',
    description: 'Comfortable and trendy kurtis'
  },
  3: {
    id: 3,
    name: 'Designer Dress',
    price: 1999,
    category: 'Dresses',
    image: 'https://via.placeholder.com/300x400/95E1D3/FFFFFF?text=Dress',
    description: 'Elegant designer dress'
  },
  4: {
    id: 4,
    name: 'Casual Shirt',
    price: 499,
    category: 'mens wear',
    image: 'https://via.placeholder.com/300x400/FFFFFF/000000?text=Shirt',
    description: 'Comfortable casual shirt'
  }
};

async function seed() {
  try {
    await db.ref('products').set(sampleProducts);
    console.log('✅ Sample products seeded to Realtime Database.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to seed products:', err);
    process.exit(1);
  }
}

seed();
