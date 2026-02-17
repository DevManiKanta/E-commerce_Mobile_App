export interface Product {
  id: string;
  title: string;
  brand: string;
  price: number;
  discountPrice: number;
  rating: number;
  images: string[];
  category: string;
  description: string;
  sizes: string[];
  colors?: { name: string; hex: string }[];
}

export const categories = ['All', 'Men', 'Women', 'Kids', 'Footwear', 'Accessories'];

export const banners = [
  {
    id: '1',
    title: 'Summer Sale',
    subtitle: 'Up to 60% Off on Top Brands',
    badge: 'LIMITED TIME',
    colorStart: '#FF3F6C',
    colorEnd: '#FF6B8A',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600',
    icon: 'flame' as const,
  },
  {
    id: '2',
    title: 'New Arrivals',
    subtitle: 'Fresh Styles Added Daily',
    badge: 'JUST IN',
    colorStart: '#FF905A',
    colorEnd: '#FFBD59',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600',
    icon: 'sparkles' as const,
  },
  {
    id: '3',
    title: 'Trending Now',
    subtitle: 'Curated Top Picks for You',
    badge: 'HOT',
    colorStart: '#7C3AED',
    colorEnd: '#A78BFA',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600',
    icon: 'trending-up' as const,
  },
  {
    id: '4',
    title: 'Premium Brands',
    subtitle: 'Flat 40% Off Everything',
    badge: 'EXCLUSIVE',
    colorStart: '#0EA5E9',
    colorEnd: '#38BDF8',
    image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600',
    icon: 'diamond' as const,
  },
];

export const products: Product[] = [
  {
    id: '1',
    title: 'Slim Fit Casual Shirt',
    brand: 'Roadster',
    price: 1499,
    discountPrice: 899,
    rating: 4.3,
    images: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400',
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400',
    ],
    category: 'Men',
    description: 'A stylish slim fit casual shirt perfect for everyday wear. Made with premium cotton blend fabric that ensures comfort throughout the day. Features a modern collar design and a relaxed yet tailored fit.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Blue', hex: '#4A90E2' },
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Black', hex: '#000000' },
      { name: 'Navy', hex: '#001F54' },
    ],
  },
  {
    id: '2',
    title: 'Floral Print Maxi Dress',
    brand: 'ONLY',
    price: 2799,
    discountPrice: 1679,
    rating: 4.5,
    images: [
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400',
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400',
    ],
    category: 'Women',
    description: 'Beautiful floral print maxi dress with a flowing silhouette. Features a flattering V-neckline, adjustable waist tie, and a gorgeous all-over floral pattern that is perfect for brunch or weekend outings.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Floral Pink', hex: '#FFB6C1' },
      { name: 'Floral Blue', hex: '#87CEEB' },
      { name: 'Floral Yellow', hex: '#FFD700' },
    ],
  },
  {
    id: '3',
    title: 'Classic Denim Jacket',
    brand: 'Levis',
    price: 3999,
    discountPrice: 2799,
    rating: 4.7,
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400',
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400',
    ],
    category: 'Men',
    description: 'Timeless classic denim jacket crafted from premium washed denim. Features traditional button closure, chest pockets, and adjustable waist tabs. A wardrobe essential that pairs with everything.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Light Blue', hex: '#ADD8E6' },
      { name: 'Dark Blue', hex: '#00008B' },
      { name: 'Black', hex: '#000000' },
    ],
  },
  {
    id: '4',
    title: 'Running Sneakers Pro',
    brand: 'Nike',
    price: 5999,
    discountPrice: 4499,
    rating: 4.6,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400',
    ],
    category: 'Footwear',
    description: 'High-performance running sneakers with responsive cushioning and breathable mesh upper. Designed for comfort during long runs with an ergonomic sole that provides excellent traction.',
    sizes: ['6', '7', '8', '9', '10', '11'],
    colors: [
      { name: 'Black/White', hex: '#000000' },
      { name: 'Red/White', hex: '#FF0000' },
      { name: 'Blue/White', hex: '#0000FF' },
      { name: 'Grey', hex: '#808080' },
    ],
  },
  {
    id: '5',
    title: 'Printed Cotton T-Shirt',
    brand: 'H&M',
    price: 799,
    discountPrice: 499,
    rating: 4.1,
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=400',
    ],
    category: 'Men',
    description: 'Comfortable cotton t-shirt with a unique graphic print. Made from 100% organic cotton for a soft feel against the skin. Features a regular fit that looks great on all body types.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Black', hex: '#000000' },
      { name: 'Grey', hex: '#808080' },
      { name: 'Navy', hex: '#001F54' },
      { name: 'Red', hex: '#FF0000' },
    ],
  },
  {
    id: '6',
    title: 'Leather Crossbody Bag',
    brand: 'Lavie',
    price: 2499,
    discountPrice: 1499,
    rating: 4.4,
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400',
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400',
    ],
    category: 'Accessories',
    description: 'Elegant leather crossbody bag with multiple compartments. Features an adjustable strap, secure zip closure, and a compact design that holds all your essentials while keeping your hands free.',
    sizes: ['One Size'],
  },
  {
    id: '7',
    title: 'Kids Cartoon Print Tee',
    brand: 'Max',
    price: 599,
    discountPrice: 399,
    rating: 4.2,
    images: [
      'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400',
      'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=400',
    ],
    category: 'Kids',
    description: 'Fun and colorful cartoon print t-shirt for kids. Made with soft, breathable cotton that is gentle on sensitive skin. Features vibrant prints that kids love and parents approve of.',
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'],
  },
  {
    id: '8',
    title: 'Aviator Sunglasses',
    brand: 'Ray-Ban',
    price: 6999,
    discountPrice: 4899,
    rating: 4.8,
    images: [
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400',
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400',
    ],
    category: 'Accessories',
    description: 'Classic aviator sunglasses with UV protection lenses. Features a lightweight metal frame, adjustable nose pads, and timeless design that complements any face shape and outfit.',
    sizes: ['One Size'],
  },
  {
    id: '9',
    title: 'High-Waist Skinny Jeans',
    brand: 'Zara',
    price: 2999,
    discountPrice: 1999,
    rating: 4.4,
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400',
      'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400',
    ],
    category: 'Women',
    description: 'Flattering high-waist skinny jeans with stretch denim. Features a five-pocket design, button and zip fly closure, and a figure-hugging fit that elongates the legs beautifully.',
    sizes: ['24', '26', '28', '30', '32'],
  },
  {
    id: '10',
    title: 'Canvas Slip-On Shoes',
    brand: 'Vans',
    price: 3499,
    discountPrice: 2449,
    rating: 4.5,
    images: [
      'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=400',
      'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=400',
    ],
    category: 'Footwear',
    description: 'Classic canvas slip-on shoes with signature waffle sole. Easy to put on and take off with elastic side accents. Perfect for casual everyday wear with a timeless skater-inspired look.',
    sizes: ['6', '7', '8', '9', '10', '11'],
  },
  {
    id: '11',
    title: 'Wrap Midi Skirt',
    brand: 'Mango',
    price: 1999,
    discountPrice: 1399,
    rating: 4.3,
    images: [
      'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400',
      'https://images.unsplash.com/photo-1592301933927-35b597393c0a?w=400',
    ],
    category: 'Women',
    description: 'Elegant wrap midi skirt with a flattering A-line silhouette. Made from flowing fabric with a tie-waist detail. Transitions effortlessly from office to evening with the right top.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: '12',
    title: 'Kids Denim Overalls',
    brand: 'GAP',
    price: 1799,
    discountPrice: 1079,
    rating: 4.6,
    images: [
      'https://images.unsplash.com/photo-1543854589-fdd4d2e3b6d0?w=400',
      'https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=400',
    ],
    category: 'Kids',
    description: 'Adorable denim overalls for kids with adjustable straps and multiple pockets. Made from durable yet soft denim that withstands active play. Features snap closures for easy dressing.',
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
  },
  {
    id: '13',
    title: 'Formal Blazer',
    brand: 'Arrow',
    price: 4999,
    discountPrice: 3499,
    rating: 4.5,
    images: [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
      'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=400',
    ],
    category: 'Men',
    description: 'Sharp formal blazer with a modern slim fit. Crafted from premium wool blend fabric with full lining. Features notch lapels, two-button closure, and functional pockets for a polished professional look.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
  },
  {
    id: '14',
    title: 'Analog Wrist Watch',
    brand: 'Fossil',
    price: 8999,
    discountPrice: 6299,
    rating: 4.7,
    images: [
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400',
      'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400',
    ],
    category: 'Accessories',
    description: 'Sophisticated analog wrist watch with a stainless steel case and genuine leather strap. Features a clean dial design with date display and water resistance up to 50 meters.',
    sizes: ['One Size'],
  },
  {
    id: '15',
    title: 'Sports Running Shorts',
    brand: 'Adidas',
    price: 1299,
    discountPrice: 909,
    rating: 4.3,
    images: [
      'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=400',
      'https://images.unsplash.com/photo-1562183241-b937e95585b6?w=400',
    ],
    category: 'Men',
    description: 'Lightweight sports running shorts with moisture-wicking technology. Features an elastic waistband with drawstring, side pockets, and reflective details for visibility during low-light runs.',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: '16',
    title: 'Bohemian Maxi Skirt',
    brand: 'FabIndia',
    price: 1899,
    discountPrice: 1329,
    rating: 4.2,
    images: [
      'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400',
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400',
    ],
    category: 'Women',
    description: 'Free-spirited bohemian maxi skirt with intricate print patterns. Features a comfortable elastic waistband, flowing tiers, and a vibrant color palette inspired by traditional textiles.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    id: '17',
    title: 'Chelsea Boots',
    brand: 'Clarks',
    price: 6499,
    discountPrice: 4549,
    rating: 4.6,
    images: [
      'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=400',
      'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=400',
    ],
    category: 'Footwear',
    description: 'Classic Chelsea boots with elastic side panels and pull tab for easy on-off. Crafted from premium leather with a cushioned insole for all-day comfort and a durable rubber sole.',
    sizes: ['7', '8', '9', '10', '11'],
  },
  {
    id: '18',
    title: 'Kids Party Dress',
    brand: 'Allen Solly Junior',
    price: 1499,
    discountPrice: 1049,
    rating: 4.4,
    images: [
      'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=400',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400',
    ],
    category: 'Kids',
    description: 'Charming party dress for kids with delicate embroidery and tulle overlay. Features a back zip closure, comfortable lining, and a twirl-worthy flared skirt that little ones will adore.',
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'],
  },
  {
    id: '19',
    title: 'Leather Belt',
    brand: 'Tommy Hilfiger',
    price: 2499,
    discountPrice: 1749,
    rating: 4.5,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
      'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=400',
    ],
    category: 'Accessories',
    description: 'Premium leather belt with a polished metal buckle featuring signature branding. Made from genuine full-grain leather that develops a beautiful patina over time.',
    sizes: ['30', '32', '34', '36', '38'],
  },
  {
    id: '20',
    title: 'Crop Top with Ruffle',
    brand: 'Forever 21',
    price: 999,
    discountPrice: 699,
    rating: 4.1,
    images: [
      'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=400',
      'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400',
    ],
    category: 'Women',
    description: 'Trendy crop top with playful ruffle details and a sweetheart neckline. Made from lightweight fabric that is perfect for warm-weather styling. Pairs beautifully with high-waisted bottoms.',
    sizes: ['XS', 'S', 'M', 'L'],
  },
];

export function getPaginatedProducts(
  page: number,
  limit: number = 6,
  category?: string,
  searchQuery?: string,
  sortBy?: string
): { data: Product[]; hasMore: boolean; total: number } {
  let filtered = [...products];

  if (category && category !== 'All') {
    filtered = filtered.filter(p => p.category === category);
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      p =>
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  if (sortBy === 'low-high') {
    filtered.sort((a, b) => a.discountPrice - b.discountPrice);
  } else if (sortBy === 'high-low') {
    filtered.sort((a, b) => b.discountPrice - a.discountPrice);
  } else if (sortBy === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  const start = (page - 1) * limit;
  const end = start + limit;
  const data = filtered.slice(start, end);

  return {
    data,
    hasMore: end < filtered.length,
    total: filtered.length,
  };
}
