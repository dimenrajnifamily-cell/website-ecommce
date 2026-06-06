import insforge from './insforge-client.js';

const products = [
  {
    id: "w-trench-01",
    title: "Wool Wrap Trench Coat",
    category: "women",
    price: 220.00,
    oldPrice: 280.00,
    isNew: true,
    isSale: false,
    images: [
      "assets/hero_women.png",
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&q=80"
    ],
    sizes: ["S", "M", "L"],
    description: "An elegant, longline wrap coat crafted from a heavy, double-faced wool blend. Designed with exaggerated lapels, an adjustable waist belt, and deep welt pockets. Offering structured warmth with a modern slouchy drape.",
    details: [
      "70% Wool, 30% Polyester",
      "Dry clean only",
      "Double-breasted tie closure",
      "Relaxed fit - we recommend sizing down if you prefer a closer fit"
    ]
  },
  {
    id: "w-blazer-02",
    title: "Minimalist Linen Blazer",
    category: "women",
    price: 160.00,
    oldPrice: null,
    isNew: false,
    isSale: false,
    images: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80",
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80"
    ],
    sizes: ["XS", "S", "M", "L"],
    description: "Tailored from premium Belgian flax linen, this single-breasted blazer is a warm-weather classic. Features clean notched lapels, subtle shoulder padding, and front flap pockets for structural ease.",
    details: [
      "100% Linen shell; 100% Viscose lining",
      "Unstructured silhouette",
      "Corozo buttons",
      "Breathable, lightweight texture"
    ]
  },
  {
    id: "w-knit-03",
    title: "Cropped Ribbed Sweater",
    category: "women",
    price: 95.00,
    oldPrice: 120.00,
    isNew: false,
    isSale: true,
    images: [
      "https://images.unsplash.com/photo-1618220179428-22790b461013?w=600&q=80",
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&q=80"
    ],
    sizes: ["S", "M", "L", "XL"],
    description: "A soft cotton-merino wool blend sweater featuring an elegant mock neckline and wide ribbed detail. The cropped waist makes it perfect for pairing with high-waisted denim or pleated trousers.",
    details: [
      "60% Cotton, 30% Merino Wool, 10% Nylon",
      "Hand wash cold, dry flat",
      "Mockneck collar",
      "Ribbed cuffs and hemline"
    ]
  },
  {
    id: "w-trouser-04",
    title: "Pleated High-Waist Trouser",
    category: "women",
    price: 115.00,
    oldPrice: null,
    isNew: true,
    isSale: false,
    images: [
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&q=80",
      "https://images.unsplash.com/photo-1509319117193-57bab727e09d?w=600&q=80"
    ],
    sizes: ["XS", "S", "M", "L"],
    description: "These wide-leg trousers are detailed with front double pleats for structural volume. Featuring a comfortable high waist, side pockets, and a clean hook-and-bar closure.",
    details: [
      "80% Polyester, 16% Viscose, 4% Elastane",
      "Machine wash gentle",
      "Inseam: 31 inches",
      "Deep side-seam pockets"
    ]
  },
  {
    id: "w-dress-05",
    title: "Silk Asymmetric Slip Dress",
    category: "women",
    price: 185.00,
    oldPrice: null,
    isNew: false,
    isSale: false,
    images: [
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80"
    ],
    sizes: ["S", "M", "L"],
    description: "Crafted from heavy sand-washed silk, this slip dress is cut on the bias to drape fluidly over the body. Features an asymmetrical hemline and low cowl neckline for sophisticated evening dressing.",
    details: [
      "100% Mulberry Silk",
      "Dry clean only",
      "Adjustable cross-back straps",
      "Asymmetric midi hemline"
    ]
  },
  {
    id: "w-shirt-06",
    title: "Oversized Poplin Shirt",
    category: "women",
    price: 75.00,
    oldPrice: 95.00,
    isNew: false,
    isSale: true,
    images: [
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80",
      "https://images.unsplash.com/photo-1551854838-212c50b4c184?w=600&q=80"
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    description: "An everyday essential. Cut from a crisp organic cotton poplin, this oversized button-down features dropped shoulders, a single chest pocket, and a clean curved hem.",
    details: [
      "100% Organic Cotton Poplin",
      "Machine wash cold",
      "Mother-of-pearl buttons",
      "Elongated cuffs"
    ]
  },
  {
    id: "m-blazer-07",
    title: "Structured Tailored Blazer",
    category: "men",
    price: 240.00,
    oldPrice: null,
    isNew: true,
    isSale: false,
    images: [
      "assets/hero_men.png",
      "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&q=80"
    ],
    sizes: ["M", "L", "XL"],
    description: "Crafted from a refined wool blend with subtle texture, this blazer is cut in a modern regular silhouette. Designed with notched lapels, two-button closure, and double back vents for comfort.",
    details: [
      "65% Wool, 35% Polyester",
      "Dry clean only",
      "Two-button closure",
      "Fully lined with internal chest pockets"
    ]
  },
  {
    id: "m-knit-08",
    title: "Cashmere Mockneck Sweater",
    category: "men",
    price: 180.00,
    oldPrice: 220.00,
    isNew: false,
    isSale: true,
    images: [
      "https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?w=600&q=80",
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&q=80"
    ],
    sizes: ["S", "M", "L", "XL"],
    description: "Knit from premium 2-ply grade-A Mongolian cashmere, this mockneck offers unparalleled softness and warmth. Features a clean tubular neck finishing and ribbed trims.",
    details: [
      "100% Cashmere",
      "Hand wash warm or dry clean",
      "Naturally thermoregulating",
      "Standard fit"
    ]
  },
  {
    id: "m-shirt-09",
    title: "Relaxed Linen Button-Down",
    category: "men",
    price: 110.00,
    oldPrice: null,
    isNew: false,
    isSale: false,
    images: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80",
      "https://images.unsplash.com/photo-1626497764746-6dc36546b388?w=600&q=80"
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    description: "Garment-dyed for a soft, worn-in feel, this breathable linen shirt is cut in a slightly relaxed fit. Perfect for layering over tees or wearing on its own.",
    details: [
      "100% Linen",
      "Machine wash warm",
      "Soft collar",
      "Curved hemline"
    ]
  },
  {
    id: "m-trouser-10",
    title: "Relaxed Wool Trousers",
    category: "men",
    price: 140.00,
    oldPrice: 170.00,
    isNew: false,
    isSale: true,
    images: [
      "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80",
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=600&q=80"
    ],
    sizes: ["30", "32", "34", "36"],
    description: "These tailored trousers feature a relaxed straight-leg cut from lightweight worsted wool. Finished with a clean tab waistband, side slip pockets, and ironed creases.",
    details: [
      "100% Wool",
      "Dry clean recommended",
      "Straight-leg silhouette",
      "Hook-and-bar front closure"
    ]
  },
  {
    id: "m-jacket-11",
    title: "Technical Windbreaker Trench",
    category: "men",
    price: 290.00,
    oldPrice: null,
    isNew: true,
    isSale: false,
    images: [
      "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=600&q=80",
      "https://images.unsplash.com/photo-1488161628813-04466f872be2?w=600&q=80"
    ],
    sizes: ["S", "M", "L", "XL"],
    description: "A water-repellent, structured lightweight trench coat featuring hidden snap closures and storm flaps. Crafted from a high-density technical nylon fabric for weather protection.",
    details: [
      "100% Recycled Nylon shell",
      "Water-repellent finish",
      "Underarm ventilation eyelets",
      "Inner zipper wallet pocket"
    ]
  },
  {
    id: "m-shoe-12",
    title: "Minimalist Leather Sneaker",
    category: "men",
    price: 160.00,
    oldPrice: null,
    isNew: false,
    isSale: false,
    images: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&q=80",
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&q=80"
    ],
    sizes: ["40", "41", "42", "43", "44"],
    description: "Handcrafted in Portugal from butter-soft Italian calf leather, these low-top sneakers feature a clean, logo-free silhouette, leather lining, and durable rubber Margom soles.",
    details: [
      "100% Calf Leather upper; 100% Leather lining",
      "Margom rubber cupsole",
      "Handmade in Portugal",
      "Includes extra set of cotton laces"
    ]
  },

  // ── New Female Dress Collection ─────────────────────────────────────────────
  {
    id: "w-dress-13",
    title: "Elegant Satin Slip Dress",
    category: "women",
    price: 120.00,
    oldPrice: null,
    isNew: true,
    isSale: false,
    images: [
      "https://images.pexels.com/photos/20851443/pexels-photo-20851443.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/20851443/pexels-photo-20851443.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    sizes: ["XS", "S", "M", "L"],
    description: "Smooth satin finish with a sleek minimal silhouette. A timeless piece that transitions effortlessly from day to evening with understated elegance.",
    details: [
      "100% Polyester Satin",
      "Hand wash or dry clean",
      "Adjustable shoulder straps",
      "Slip-on style with minimal hardware"
    ]
  },
  {
    id: "w-dress-14",
    title: "Floral Summer Maxi Dress",
    category: "women",
    price: 105.00,
    oldPrice: null,
    isNew: true,
    isSale: false,
    images: [
      "https://images.pexels.com/photos/10324427/pexels-photo-10324427.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/10324427/pexels-photo-10324427.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    sizes: ["S", "M", "L", "XL"],
    description: "Lightweight fabric with vibrant floral print for summer. This flowy maxi dress keeps you cool and effortlessly stylish all season long.",
    details: [
      "100% Viscose",
      "Machine wash cold, gentle cycle",
      "All-over floral print",
      "Elasticated waist for a flattering fit"
    ]
  },
  {
    id: "w-dress-15",
    title: "Classic Bodycon Midi Dress",
    category: "women",
    price: 105.00,
    oldPrice: 130.00,
    isNew: false,
    isSale: true,
    images: [
      "https://images.pexels.com/photos/20425504/pexels-photo-20425504.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/20425504/pexels-photo-20425504.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    sizes: ["XS", "S", "M", "L"],
    description: "Fitted design highlighting curves with modern elegant style. A wardrobe staple that pairs seamlessly with heels or white sneakers.",
    details: [
      "92% Polyester, 8% Elastane",
      "Machine wash cold",
      "Stretch fabric for comfort",
      "Midi length"
    ]
  },
  {
    id: "w-dress-16",
    title: "Chic Off-Shoulder Evening Dress",
    category: "women",
    price: 110.00,
    oldPrice: null,
    isNew: false,
    isSale: false,
    images: [
      "https://images.pexels.com/photos/31556459/pexels-photo-31556459.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/31556459/pexels-photo-31556459.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    sizes: ["S", "M", "L"],
    description: "Stylish off-shoulder design perfect for evening occasions. Features a structured bust and flowing skirt for a romantic silhouette.",
    details: [
      "100% Polyester",
      "Dry clean recommended",
      "Built-in boning for support",
      "Concealed back zip closure"
    ]
  },
  {
    id: "w-dress-17",
    title: "Minimalist Linen Wrap Dress",
    category: "women",
    price: 140.00,
    oldPrice: null,
    isNew: true,
    isSale: false,
    images: [
      "https://images.pexels.com/photos/31556462/pexels-photo-31556462.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/31556462/pexels-photo-31556462.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    description: "Breathable linen fabric with clean wrap style design. An effortlessly chic summer essential that complements any occasion from brunch to beach.",
    details: [
      "100% Linen",
      "Machine wash cold",
      "Self-tie wrap closure",
      "V-neckline with flutter sleeves"
    ]
  },
  {
    id: "w-dress-18",
    title: "Silk A-Line Party Dress",
    category: "women",
    price: 150.00,
    oldPrice: null,
    isNew: false,
    isSale: false,
    images: [
      "https://images.pexels.com/photos/11040451/pexels-photo-11040451.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/11040451/pexels-photo-11040451.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    sizes: ["S", "M", "L"],
    description: "Soft silk material with flattering A-line party fit. Designed for celebrations, this dress radiates elegance with a subtle sheen and graceful flow.",
    details: [
      "100% Silk",
      "Dry clean only",
      "A-line silhouette",
      "Subtle pleating at waist"
    ]
  },
  {
    id: "w-dress-19",
    title: "Boho Printed Maxi Dress",
    category: "women",
    price: 85.00,
    oldPrice: 110.00,
    isNew: false,
    isSale: true,
    images: [
      "https://images.pexels.com/photos/5690224/pexels-photo-5690224.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/5690224/pexels-photo-5690224.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    sizes: ["S", "M", "L", "XL"],
    description: "Relaxed boho style with colorful prints and flowy fit. An easygoing maxi perfect for festivals, vacations, and sunny weekend outings.",
    details: [
      "100% Viscose",
      "Machine wash cold",
      "Tiered skirt for extra volume",
      "Smocked elasticated bodice"
    ]
  },
  {
    id: "w-dress-20",
    title: "Ribbed Knit Casual Dress",
    category: "women",
    price: 130.00,
    oldPrice: null,
    isNew: false,
    isSale: false,
    images: [
      "https://images.pexels.com/photos/13715555/pexels-photo-13715555.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/13715555/pexels-photo-13715555.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    sizes: ["XS", "S", "M", "L"],
    description: "Comfortable ribbed knit fabric ideal for daily wear. A minimalist silhouette that blends effortlessly into everyday looks with timeless appeal.",
    details: [
      "60% Cotton, 40% Acrylic",
      "Machine wash gentle",
      "Ribbed texture throughout",
      "Stretch for comfort"
    ]
  },
  {
    id: "w-dress-21",
    title: "Pleated Chiffon Midi Dress",
    category: "women",
    price: 76.00,
    oldPrice: 95.00,
    isNew: false,
    isSale: true,
    images: [
      "https://images.pexels.com/photos/5663073/pexels-photo-5663073.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/5663073/pexels-photo-5663073.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    sizes: ["S", "M", "L", "XL"],
    description: "Elegant pleated chiffon design with soft flowing texture. The delicate pleats add dimension and movement, creating a romantic and feminine silhouette.",
    details: [
      "100% Polyester Chiffon",
      "Hand wash cold, line dry",
      "Pleated midi skirt",
      "Hidden side zip"
    ]
  },
  {
    id: "w-dress-22",
    title: "Tailored Blazer Dress",
    category: "women",
    price: 160.00,
    oldPrice: null,
    isNew: true,
    isSale: false,
    images: [
      "https://images.pexels.com/photos/30985122/pexels-photo-30985122.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/30985122/pexels-photo-30985122.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    sizes: ["XS", "S", "M", "L"],
    description: "Structured blazer style dress with sharp modern look. Power dressing redefined — this versatile piece commands presence from boardroom to evening out.",
    details: [
      "65% Polyester, 35% Viscose",
      "Dry clean only",
      "Notched lapels with gold-tone buttons",
      "Front welt pockets"
    ]
  },
  {
    id: "w-dress-23",
    title: "Vintage Polka Dot Dress",
    category: "women",
    price: 170.00,
    oldPrice: null,
    isNew: true,
    isSale: false,
    images: [
      "https://images.pexels.com/photos/19881409/pexels-photo-19881409.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/19881409/pexels-photo-19881409.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    sizes: ["S", "M", "L"],
    description: "Retro inspired polka dot design with timeless appeal. This charming dress blends vintage aesthetics with modern tailoring for a look that never goes out of style.",
    details: [
      "100% Cotton",
      "Machine wash cold",
      "Polka dot print all-over",
      "Fitted bodice with full skirt"
    ]
  },
  {
    id: "w-dress-24",
    title: "Asymmetric Hem Designer Dress",
    category: "women",
    price: 100.00,
    oldPrice: null,
    isNew: false,
    isSale: false,
    images: [
      "https://images.pexels.com/photos/6899096/pexels-photo-6899096.jpeg?auto=compress&cs=tinysrgb&w=600",
      "https://images.pexels.com/photos/6899096/pexels-photo-6899096.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    sizes: ["XS", "S", "M", "L"],
    description: "Unique asymmetric hem with bold contemporary fashion statement. A conversation piece that celebrates modern artistry with its unexpected silhouette.",
    details: [
      "100% Polyester",
      "Dry clean recommended",
      "Asymmetric hi-lo hemline",
      "Concealed back zip"
    ]
  }
];

// If using ES modules
export default products;
export { products };

// Asynchronous loader to fetch products from InsForge database
export async function loadProducts() {
  try {
    const { data, error } = await insforge.database.from('products').select('*');
    if (error) {
      console.warn('Error fetching products from database, using local catalog fallback:', error);
      return;
    }
    if (data && data.length > 0) {
      // Clear array in-place to preserve references imported in other modules
      products.length = 0;
      data.forEach(p => {
        products.push({
          id: p.id,
          title: p.title,
          category: p.category,
          price: Number(p.price),
          oldPrice: p.old_price ? Number(p.old_price) : null,
          isNew: p.is_new,
          isSale: p.is_sale,
          images: p.images,
          sizes: p.sizes,
          description: p.description,
          details: p.details || []
        });
      });
      console.log(`Synced ${data.length} products from InsForge database.`);
    }
  } catch (err) {
    console.error('Unexpected error loading products from database, using local catalog fallback:', err);
  }
}

