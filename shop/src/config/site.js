const configuredNumber = import.meta.env.VITE_WHATSAPP_NUMBER || ''

export const SITE = {
  // Replace this demo brand in .env with VITE_SHOP_NAME before publishing.
  name: import.meta.env.VITE_SHOP_NAME || 'TIMEFORM',
  tagline: 'A considered collection of timepieces.',
  description: 'Discover wristwatches chosen for everyday style, thoughtful details and timeless appeal. Browse the collection and order directly through WhatsApp.',
  whatsappNumber: configuredNumber.replace(/\D/g, ''),
  currency: 'Rs.',
  address: import.meta.env.VITE_SHOP_ADDRESS || '',
  phoneDisplay: import.meta.env.VITE_SHOP_PHONE_DISPLAY || '',
  email: import.meta.env.VITE_SHOP_EMAIL || '',
  mapsQuery: import.meta.env.VITE_SHOP_MAPS_QUERY || '',
  social: {
    instagram: import.meta.env.VITE_INSTAGRAM_URL || '',
    facebook: import.meta.env.VITE_FACEBOOK_URL || '',
  },
}

// Demo-only catalogue. These products are never inserted into Supabase.
// Product photography is served from Unsplash; replace demo content with the shop's own stock before launch.
const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`
const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
const roseGoldImage = 'https://images.pexels.com/photos/30639797/pexels-photo-30639797/free-photo-of-elegant-rose-gold-watch-on-wrist-close-up.jpeg?auto=compress&dpr=1&h=750&w=1260'

export const LOCAL_PRODUCTS = [
  {
    id: 'demo-watch-01', name: 'The Meridian Chronograph', category: 'Luxury Watches', price: 18900,
    description: 'A confident statement piece with a dark dial and warm metallic detailing. Designed to move effortlessly from evening plans to everyday wear.',
    images: [photo('photo-1573261821759-fdd1b36d9ca5')], in_stock: true, is_featured: true, created_at: daysAgo(2),
  },
  {
    id: 'demo-watch-02', name: 'The Regent Classic', category: 'Classic Watches', price: 14500,
    description: 'An understated classic with a clean face and a refined profile. A versatile finishing touch for both formal and relaxed looks.',
    images: [photo('photo-1739145349551-6bd99442c50f')], in_stock: true, is_featured: true, created_at: daysAgo(5),
  },
  {
    id: 'demo-watch-03', name: 'The Heritage Leather', category: "Men's Watches", price: 11200,
    description: 'A timeless leather-strap look with a crisp dial and a warm, traditional character. Made for a wardrobe that values simplicity.',
    images: [photo('photo-1611726422082-ba0b74fdcfca')], in_stock: true, is_featured: false, created_at: daysAgo(12),
  },
  {
    id: 'demo-watch-04', name: 'The Noir Signature', category: 'Luxury Watches', price: 22500,
    description: 'Dark, polished and quietly expressive. The black-and-gold look brings a little drama without overpowering your style.',
    images: [photo('photo-1610897534349-7759782118b9')], in_stock: true, is_featured: true, created_at: daysAgo(1),
  },
  {
    id: 'demo-watch-05', name: 'The Rose Edit', category: "Women's Watches", price: 9800,
    description: 'A refined rose-gold look with a clean, elegant profile. A thoughtful everyday accessory with a warm, modern feel.',
    images: [roseGoldImage], in_stock: true, is_featured: false, created_at: daysAgo(4),
  },
  {
    id: 'demo-watch-06', name: 'The Azure Mesh', category: 'Classic Watches', price: 13200,
    description: 'A rich blue dial meets a sleek silver mesh look. Clean lines and a cool palette make this an easy daily favourite.',
    images: [photo('photo-1582150264904-e0bea5ef0ad1')], in_stock: true, is_featured: true, created_at: daysAgo(7),
  },
  {
    id: 'demo-watch-07', name: 'The Blue Horizon', category: 'Sports Watches', price: 16700,
    description: 'A bold blue-dial design with a sporty presence. A strong choice for casual outfits and weekends on the move.',
    images: [photo('photo-1677769235774-72e8abab1150')], in_stock: false, is_featured: false, created_at: daysAgo(18),
  },
  {
    id: 'demo-watch-08', name: 'The Digital One', category: 'Digital Watches', price: 7600,
    description: 'A practical digital look with a clean, modern silhouette. An easygoing option for everyday routines and casual styling.',
    images: [photo('photo-1579116971616-ea6ab3fff959')], in_stock: true, is_featured: false, created_at: daysAgo(9),
  },
  {
    id: 'demo-watch-09', name: 'The Deepwater Sport', category: 'Sports Watches', price: 15400,
    description: 'A strong diver-inspired design with a deep blue face and a confident silhouette. Built for a sporty look, day after day.',
    images: [photo('photo-1590087023009-2ec09f26a9f2')], in_stock: true, is_featured: false, created_at: daysAgo(3),
  },
]

export const CATEGORY_SUGGESTIONS = [
  "Men's Watches", "Women's Watches", 'Luxury Watches', 'Sports Watches', 'Casual Watches', 'Digital Watches', 'Classic Watches',
]
