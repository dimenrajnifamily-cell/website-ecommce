import products, { loadProducts } from './products.js';
import cart from './cart.js';
import router from './router.js';
import insforge from './insforge-client.js';

let currentUser = null;

// --- Initialization & Global Elements ---
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

async function initApp() {
  // Bind Router Path Listeners
  router.on('/', () => renderHome());
  router.on('/shop', (params) => renderShop(params));
  router.on('/product', (params) => renderProductDetail(params));
  router.on('/cart', () => renderCartPage());
  router.on('/checkout', () => renderCheckout());
  router.on('/profile', () => renderProfilePage());

  // Load dynamic catalog from database
  await loadProducts();

  // Recover user session if exists
  await checkAuthStatus();

  // Trigger Routing
  router.handleRoute();

  // Initialize Global Interface Listeners (Navbar, Drawers, Modals)
  setupGlobalListeners();
  updateCartUI();
}

async function checkAuthStatus() {
  try {
    const { data: { user } } = await insforge.auth.getUser();
    if (user) {
      currentUser = user;
      await cart.syncWithDatabase();
      updateProfileNavState();
    } else {
      currentUser = null;
    }
  } catch (err) {
    console.error('Error recovering user session:', err);
  }
}

function updateProfileNavState() {
  const profileBtn = document.getElementById('nav-profile-btn');
  if (profileBtn) {
    if (currentUser) {
      profileBtn.innerHTML = '👤✓';
      profileBtn.title = `Profile (${currentUser.email})`;
    } else {
      profileBtn.innerHTML = '👤';
      profileBtn.title = 'Sign In';
    }
  }
}

// Keep track of active slideshow interval
let heroSliderInterval = null;

// --- Global UI Listeners ---
function setupGlobalListeners() {
  // 1. Navbar Scroll effect
  window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // 2. Mobile Menu Toggle
  const mobileToggle = document.querySelector('.mobile-nav-toggle');
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      document.body.classList.toggle('mobile-nav-active');
    });
  }

  // 3. Search Expandable
  const searchBtn = document.querySelector('.search-btn');
  const searchInputWrapper = document.querySelector('.search-input-wrapper');
  const searchInput = document.querySelector('.search-input');

  if (searchBtn && searchInputWrapper && searchInput) {
    searchBtn.addEventListener('click', (e) => {
      if (!searchInputWrapper.classList.contains('active')) {
        searchInputWrapper.classList.add('active');
        searchInput.focus();
        e.stopPropagation();
      } else {
        const query = searchInput.value.trim();
        if (query) {
          // Go to shop and search
          router.navigate(`#/shop?search=${encodeURIComponent(query)}`);
          searchInput.value = '';
          searchInputWrapper.classList.remove('active');
        } else {
          searchInputWrapper.classList.remove('active');
        }
      }
    });

    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query) {
          router.navigate(`#/shop?search=${encodeURIComponent(query)}`);
          searchInput.value = '';
          searchInputWrapper.classList.remove('active');
        }
      }
    });

    // Close search input if clicked outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-container')) {
        searchInputWrapper.classList.remove('active');
      }
    });
  }

  // 4. Cart Drawer Toggles
  const cartToggle = document.querySelector('.cart-toggle');
  const cartDrawerClose = document.querySelector('.cart-drawer-close');
  const cartDrawerBackdrop = document.querySelector('.cart-drawer-backdrop');

  if (cartToggle) {
    cartToggle.addEventListener('click', () => {
      cartDrawerBackdrop.classList.add('active');
    });
  }

  if (cartDrawerClose) {
    cartDrawerClose.addEventListener('click', () => {
      cartDrawerBackdrop.classList.remove('active');
    });
  }

  if (cartDrawerBackdrop) {
    cartDrawerBackdrop.addEventListener('click', (e) => {
      if (e.target === cartDrawerBackdrop) {
        cartDrawerBackdrop.classList.remove('active');
      }
    });
  }

  // 5. Auth Modal Toggles
  const profileToggle = document.querySelector('.profile-toggle');
  const authModalClose = document.querySelector('.modal-close');
  const authModalBackdrop = document.getElementById('auth-modal');

  if (profileToggle) {
    profileToggle.addEventListener('click', () => {
      if (currentUser) {
        router.navigate('#/profile');
      } else {
        authModalBackdrop.classList.add('active');
      }
    });
  }

  if (authModalClose) {
    authModalClose.addEventListener('click', () => {
      authModalBackdrop.classList.remove('active');
    });
  }

  if (authModalBackdrop) {
    authModalBackdrop.addEventListener('click', (e) => {
      if (e.target === authModalBackdrop) {
        authModalBackdrop.classList.remove('active');
      }
    });

    // Handle tab switching inside auth modal
    const tabs = authModalBackdrop.querySelectorAll('.modal-tab');
    const forms = authModalBackdrop.querySelectorAll('.auth-form');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        forms.forEach(f => f.classList.remove('active'));

        tab.classList.add('active');
        const targetForm = authModalBackdrop.querySelector(`#form-${tab.dataset.tab}`);
        if (targetForm) targetForm.classList.add('active');
      });
    });

    // Connect Login/Signup Form submission to InsForge
    const loginForm = document.getElementById('form-login');
    const signupForm = document.getElementById('form-signup');

    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = loginForm.querySelector('input[type="email"]').value;
        const password = loginForm.querySelector('input[type="password"]').value;

        const submitBtn = loginForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Signing In...';

        const { data, error } = await insforge.auth.signInWithPassword({ email, password });

        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In';

        if (error) {
          showToast(`Login failed: ${error.message}`);
          return;
        }

        if (data) {
          currentUser = data.user;
          showToast(`Welcome back! Successfully logged in.`);
          authModalBackdrop.classList.remove('active');
          loginForm.reset();
          updateProfileNavState();
          await cart.syncWithDatabase();
          updateCartUI();
          if (document.getElementById('checkout-view').classList.contains('active')) {
            renderCheckout();
          }
        }
      });
    }

    if (signupForm) {
      signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = signupForm.querySelector('input[placeholder="John Doe"]').value;
        const email = signupForm.querySelector('input[type="email"]').value;
        const password = signupForm.querySelector('input[type="password"]').value;

        const submitBtn = signupForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating Account...';

        const { data, error } = await insforge.auth.signUp({
          email,
          password,
          metadata: { name }
        });

        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';

        if (error) {
          showToast(`Sign up failed: ${error.message}`);
          return;
        }

        if (data) {
          showToast(`Account created! Verification code sent to ${email}.`);
          const otp = prompt('Please enter the 6-digit verification code sent to your email:');
          if (otp) {
            const { data: verifyData, error: verifyError } = await insforge.auth.verifyEmail({
              email,
              otp
            });

            if (verifyError) {
              showToast(`Verification failed: ${verifyError.message}. Please sign in to verify.`);
            } else if (verifyData) {
              currentUser = verifyData.user;
              showToast(`Email verified! Welcome to Aura Studio.`);
              authModalBackdrop.classList.remove('active');
              signupForm.reset();
              updateProfileNavState();
              await cart.syncWithDatabase();
              updateCartUI();
            }
          } else {
            showToast('Please sign in to verify your email later.');
            authModalBackdrop.classList.remove('active');
            signupForm.reset();
          }
        }
      });
    }
  }

  // 6. Global Cart State update listener
  document.addEventListener('cartUpdated', () => {
    updateCartUI();
  });

  // 7. Global Event delegation for "Quick Add" & Links
  document.addEventListener('click', (e) => {
    // Quick Add Button Clicked
    if (e.target.classList.contains('quick-add-btn')) {
      e.preventDefault();
      const pId = e.target.dataset.id;
      const product = products.find(p => p.id === pId);
      if (product) {
        // Default size M for quick add
        cart.addItem(product, 'M', 1);
        showToast(`Added ${product.title} (Size: M) to bag.`);
        
        // Bounce the cart icon
        const cartIcon = document.querySelector('.cart-toggle');
        if (cartIcon) {
          cartIcon.classList.add('bounce');
          setTimeout(() => cartIcon.classList.remove('bounce'), 400);
        }
      }
    }
  });

  // 8. Newsletter Footer Form Submission
  const newsletterForm = document.querySelector('.newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterForm.querySelector('.newsletter-input').value;
      if (email) {
        showToast("Thank you! You've successfully subscribed to our newsletter.");
        newsletterForm.reset();
      }
    });
  }
}

// --- Cart UI Reactivity ---
function updateCartUI() {
  const badge = document.querySelector('.cart-badge');
  const totalCount = cart.getItemCount();

  // Update badge count
  if (badge) {
    badge.textContent = totalCount;
    if (totalCount > 0) {
      badge.style.display = 'flex';
      badge.classList.add('bounce');
      setTimeout(() => badge.classList.remove('bounce'), 400);
    } else {
      badge.style.display = 'none';
    }
  }

  // Update Cart Drawer Items & Subtotals
  const drawerItems = document.querySelector('.cart-drawer-items');
  const drawerFooterSubtotal = document.querySelector('.cart-summary-subtotal-val');
  
  if (drawerItems) {
    const items = cart.getItems();
    if (items.length === 0) {
      drawerItems.innerHTML = `
        <div class="cart-empty-state">
          <span class="cart-empty-state-icon">⊙</span>
          <p>Your shopping bag is empty</p>
          <a href="#/shop" class="btn btn-secondary" style="margin-top: var(--space-md);">Shop New Arrivals</a>
        </div>
      `;
      if (drawerFooterSubtotal) drawerFooterSubtotal.textContent = '$0.00';
      
      const checkOutDrawerBtn = document.querySelector('.cart-drawer-checkout-btn');
      if (checkOutDrawerBtn) checkOutDrawerBtn.disabled = true;
    } else {
      drawerItems.innerHTML = items.map(item => `
        <div class="cart-drawer-item" data-id="${item.product.id}" data-size="${item.size}">
          <img src="${item.product.images[0]}" alt="${item.product.title}" class="cart-item-img">
          <div class="cart-item-details">
            <div>
              <div class="cart-item-title-row">
                <span class="cart-item-title">${item.product.title}</span>
                <button class="cart-item-remove" data-id="${item.product.id}" data-size="${item.size}">Remove</button>
              </div>
              <div class="cart-item-meta">Size: ${item.size}</div>
            </div>
            <div class="cart-item-bottom">
              <div class="quantity-control">
                <button class="qty-btn dec" data-id="${item.product.id}" data-size="${item.size}">-</button>
                <span class="qty-val">${item.quantity}</span>
                <button class="qty-btn inc" data-id="${item.product.id}" data-size="${item.size}">+</button>
              </div>
              <span class="cart-item-price">$${(item.product.price * item.quantity).toFixed(2)}</span>
            </div>
          </div>
        </div>
      `).join('');

      if (drawerFooterSubtotal) {
        drawerFooterSubtotal.textContent = `$${cart.getSubtotal().toFixed(2)}`;
      }
      
      const checkOutDrawerBtn = document.querySelector('.cart-drawer-checkout-btn');
      if (checkOutDrawerBtn) checkOutDrawerBtn.disabled = false;

      // Attach Event listeners inside Drawer items
      attachCartDrawerItemListeners(drawerItems);
    }
  }

  // Update Cart Page view if active
  if (document.getElementById('cart-view').classList.contains('active')) {
    renderCartPage();
  }
}

function attachCartDrawerItemListeners(container) {
  // Quantity Increase
  container.querySelectorAll('.qty-btn.inc').forEach(btn => {
    btn.addEventListener('click', () => {
      const { id, size } = btn.dataset;
      const item = cart.getItems().find(i => i.product.id === id && i.size === size);
      if (item) cart.updateQuantity(id, size, item.quantity + 1);
    });
  });

  // Quantity Decrease
  container.querySelectorAll('.qty-btn.dec').forEach(btn => {
    btn.addEventListener('click', () => {
      const { id, size } = btn.dataset;
      const item = cart.getItems().find(i => i.product.id === id && i.size === size);
      if (item) cart.updateQuantity(id, size, item.quantity - 1);
    });
  });

  // Remove Item
  container.querySelectorAll('.cart-item-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const { id, size } = btn.dataset;
      cart.removeItem(id, size);
  showToast("Item removed from bag.");
    });
  });
}

// --- Dynamic View: Homepage ---
function renderHome() {
  router.switchView('home-view');
  
  const homeView = document.getElementById('home-view');
  
  // Render Skeleton for Homepage
  homeView.innerHTML = `
    <!-- Fullscreen Video Hero -->
    <section class="video-hero">
      <div class="video-wrapper">
        <video autoplay loop muted playsinline class="video-bg">
          <source src="https://www.pexels.com/download/video/9801508/" type="video/mp4">
          Your browser does not support the video tag.
        </video>
      </div>
      <div class="video-overlay"></div>
      <div class="video-content">
        <h5 class="video-subtitle">Summer Campaign '26</h5>
        <h1 class="video-title">A Study in Motion</h1>
        <p class="video-desc" style="max-width: 500px; margin: 0 auto var(--space-xl); color: rgba(255,255,255,0.9); font-size: 0.95rem; font-weight: var(--weight-light); letter-spacing: 0.02em; line-height: 1.8;">
          Fluid shapes, structured canvas, and relaxed ease. Tailored to move, designed to breathe.
        </p>
        <div class="video-ctas">
          <a href="#/shop" class="btn btn-primary">Shop Now</a>
          <a href="#/shop?category=women" class="btn btn-secondary">Shop Women</a>
          <a href="#/shop?category=men" class="btn btn-secondary">Shop Men</a>
        </div>
      </div>
    </section>

    <div class="container" style="padding-top: var(--space-4xl); padding-bottom: var(--space-4xl);">
      <!-- Brand Statement -->
      <section class="brand-statement" style="text-align: center; max-width: 800px; margin: var(--space-xl) auto var(--space-4xl);">
        <h3 style="font-family: var(--font-serif); font-size: 1.85rem; font-style: italic; margin-bottom: var(--space-md); letter-spacing: -0.01em;">
          "Simplicity is the keynote of all true elegance."
        </h3>
        <p style="font-size: 0.95rem; line-height: 1.9; color: var(--color-slate);">
          Aura Studio curates contemporary fashion pieces designed with a focus on premium fabrics, precise tailoring, and architectural minimalism. Bridging the gap between casual ease and formal luxury.
        </p>
      </section>

      <!-- Category Highlights using generated visual assets -->
      <section class="category-banners">
        <a href="#/shop?category=women" class="cat-banner">
          <div class="cat-banner-bg" style="background-image: url('assets/hero_women.png');"></div>
          <div class="cat-banner-overlay">
            <h3 class="cat-banner-title">Women</h3>
            <span class="btn-text" style="color: #FFFFFF; border-color: #FFFFFF; font-size: 0.75rem; width: fit-content;">Explore Collection</span>
          </div>
        </a>
        <a href="#/shop?category=men" class="cat-banner">
          <div class="cat-banner-bg" style="background-image: url('assets/hero_men.png');"></div>
          <div class="cat-banner-overlay">
            <h3 class="cat-banner-title">Men</h3>
            <span class="btn-text" style="color: #FFFFFF; border-color: #FFFFFF; font-size: 0.75rem; width: fit-content;">Explore Collection</span>
          </div>
        </a>
      </section>

      <!-- New Arrivals Section -->
      <section class="new-arrivals" style="margin-bottom: var(--space-4xl);">
        <div class="section-header">
          <span class="section-subtitle">Curated Highlights</span>
          <h2 class="section-title">New Arrivals</h2>
        </div>
        <div class="products-grid">
          ${products.filter(p => p.isNew).slice(0, 4).map(product => renderProductCardHTML(product)).join('')}
        </div>
      </section>

      <!-- Editorial Banner -->
      <section class="promo-editorial" style="background-color: var(--color-border-light); display: grid; grid-template-columns: 1fr 1fr; align-items: center; margin-bottom: var(--space-4xl);">
        <div style="aspect-ratio: 1 / 1; overflow:hidden;">
          <img src="https://images.unsplash.com/photo-1488161628813-04466f872be2?w=800&q=80" alt="Editorial Mode" style="width: 100%; height: 100%; object-fit: cover;">
        </div>
        <div style="padding: var(--space-3xl); display: flex; flex-direction: column; gap: var(--space-md); justify-content: center;">
          <h5 style="font-size: 0.75rem; font-weight: var(--weight-bold); letter-spacing: 0.25em; text-transform: uppercase; color: var(--color-taupe);">Sartorial Vision</h5>
          <h2 style="font-size: 2.25rem; font-weight: var(--weight-light); line-height: 1.2; text-transform: uppercase;">A Study in Mono</h2>
          <p style="color: var(--color-slate); font-size: 0.9rem; line-height: 1.7;">
            Discover structures that sit in balance. Structured jackets, relaxed fluid trousers, and shirts that defy sizing. Tailored for comfort, crafted for presence.
          </p>
          <a href="#/shop" class="btn btn-primary" style="width: fit-content; margin-top: var(--space-sm);">Explore Editorial</a>
        </div>
      </section>

      <!-- Trending Section -->
      <section class="trending-now" style="margin-bottom: var(--space-4xl);">
        <div class="section-header">
          <span class="section-subtitle">Must Have Staples</span>
          <h2 class="section-title">Trending Now</h2>
        </div>
        <div class="products-grid">
          ${products.filter(p => p.isSale || !p.isNew).slice(0, 4).map(product => renderProductCardHTML(product)).join('')}
        </div>
      </section>

      <!-- Testimonials Section -->
      <section class="testimonials-section" style="margin-bottom: var(--space-2xl);">
        <div class="section-header">
          <span class="section-subtitle">Client Reviews</span>
          <h2 class="section-title">In Their Words</h2>
        </div>
        <div class="testimonials-grid">
          <div class="testimonial-card">
            <div class="rating">★★★★★</div>
            <p class="testimonial-quote">"The quality of the Wool Trench Coat is outstanding. The draping is perfect and it feels warm yet structured. Truly an investment piece."</p>
            <div class="testimonial-author">Sophia K. — Verified Buyer</div>
          </div>
          <div class="testimonial-card">
            <div class="rating">★★★★★</div>
            <p class="testimonial-quote">"Aura Studio has redefined my wardrobe staples. The minimal aesthetic, relaxed tailoring, and linen shirts are unmatched in style."</p>
            <div class="testimonial-author">Marcus L. — Verified Buyer</div>
          </div>
          <div class="testimonial-card">
            <div class="rating">★★★★★</div>
            <p class="testimonial-quote">"Absolutely love the silk slip dress. The fabric is heavy and luxurious, and it hangs beautifully. Exceeded my high expectations."</p>
            <div class="testimonial-author">Elena R. — Verified Buyer</div>
          </div>
          <div class="testimonial-card">
            <div class="rating">★★★★★</div>
            <p class="testimonial-quote">"Finding minimal, high-quality men's trousers is hard, but their Relaxed Wool Trousers are flawless. The fit is perfect."</p>
            <div class="testimonial-author">David M. — Verified Buyer</div>
          </div>
        </div>
      </section>
    </div>
  `;
}

// Helper to compile dynamic Product Card HTML
function renderProductCardHTML(product) {
  return `
    <div class="product-card" data-id="${product.id}">
      <div class="product-image-container">
        ${product.isNew ? '<span class="product-badge">New</span>' : ''}
        ${product.isSale ? '<span class="product-badge sale">Sale</span>' : ''}
        <a href="#/product?id=${product.id}">
          <img src="${product.images[0]}" alt="${product.title}" class="product-img main-img" loading="lazy">
          <img src="${product.images[1] || product.images[0]}" alt="${product.title}" class="product-img hover-img" loading="lazy">
        </a>
        <div class="quick-add-overlay">
          <button class="quick-add-btn" data-id="${product.id}">Quick Add +</button>
        </div>
      </div>
      <div class="product-info">
        <a href="#/product?id=${product.id}" class="product-title">${product.title}</a>
        <div class="product-price-wrapper">
          ${product.oldPrice ? `<span class="product-price old">$${product.oldPrice.toFixed(2)}</span>` : ''}
          <span class="product-price ${product.isSale ? 'sale-price' : ''}">$${product.price.toFixed(2)}</span>
        </div>
      </div>
    </div>
  `;
}

// --- Dynamic View: Shop / Category Listing ---
function renderShop(params) {
  router.switchView('shop-view');
  const shopView = document.getElementById('shop-view');

  const activeCategory = params.category || 'all'; // women, men, all
  const searchKeyword = params.search || '';

  // Get matching products
  let filtered = products;
  if (activeCategory !== 'all') {
    filtered = filtered.filter(p => p.category === activeCategory);
  }

  if (searchKeyword) {
    const kw = searchKeyword.toLowerCase();
    filtered = filtered.filter(p => 
      p.title.toLowerCase().includes(kw) || 
      p.description.toLowerCase().includes(kw)
    );
  }

  // Active state holders for sorting and sizes
  let sizeFilter = '';
  let sortBy = 'default'; // low-high, high-low, default

  function applyFiltersAndSort() {
    let output = [...filtered];

    // 1. Size filter
    if (sizeFilter) {
      output = output.filter(p => p.sizes.includes(sizeFilter));
    }

    // 2. Sorting
    if (sortBy === 'low-high') {
      output.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'high-low') {
      output.sort((a, b) => b.price - a.price);
    }

    // Render Grid
    const grid = document.querySelector('.products-grid.shop-grid');
    const itemsCountLabel = document.getElementById('shop-items-count');
    
    if (grid) {
      if (output.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: var(--space-4xl) 0;">
            <p style="font-size: 1.1rem; color: var(--color-slate-light);">No items matched your current filter criteria.</p>
            <button class="btn btn-secondary reset-filters-btn" style="margin-top: var(--space-md);">Clear Filters</button>
          </div>
        `;
        
        const resetBtn = grid.querySelector('.reset-filters-btn');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            sizeFilter = '';
            sortBy = 'default';
            // Reset active classes on size buttons
            document.querySelectorAll('.size-btn').forEach(btn => btn.classList.remove('active'));
            const sortSelect = document.querySelector('.sort-select');
            if (sortSelect) sortSelect.value = 'default';
            applyFiltersAndSort();
          });
        }
      } else {
        grid.innerHTML = output.map(product => renderProductCardHTML(product)).join('');
      }
    }

    if (itemsCountLabel) {
      itemsCountLabel.textContent = `${output.length} Items`;
    }
  }

  // Build structure
  const catTitle = activeCategory === 'women' ? 'WOMEN / THE MODERN ESSENTIALS' : 
                   activeCategory === 'men' ? 'MEN / SARTORIAL MODERNISM' : 
                   searchKeyword ? `SEARCH RESULTS FOR: "${searchKeyword}"` : 'EXPLORE COLLECTION';

  shopView.innerHTML = `
    <div class="container">
      <div class="shop-view-header">
        <h1 style="font-size: 2.25rem; font-weight: var(--weight-light); text-transform: uppercase;">${catTitle}</h1>
      </div>

      <div class="shop-layout">
        <!-- Sidebar Filter System -->
        <aside class="filter-sidebar">
          <div class="filter-section">
            <h4 class="filter-title">Categories</h4>
            <ul class="filter-options">
              <li><a href="#/shop" class="${activeCategory === 'all' ? 'active' : ''}">All Clothing</a></li>
              <li><a href="#/shop?category=women" class="${activeCategory === 'women' ? 'active' : ''}">Women</a></li>
              <li><a href="#/shop?category=men" class="${activeCategory === 'men' ? 'active' : ''}">Men</a></li>
            </ul>
          </div>

          <div class="filter-section">
            <h4 class="filter-title">Filter by Size</h4>
            <div class="size-grid">
              <button class="size-btn" data-size="XS">XS</button>
              <button class="size-btn" data-size="S">S</button>
              <button class="size-btn" data-size="M">M</button>
              <button class="size-btn" data-size="L">L</button>
              <button class="size-btn" data-size="XL">XL</button>
            </div>
          </div>

          <div class="filter-section">
            <h4 class="filter-title">Store Services</h4>
            <ul style="list-style: none; font-size: 0.8rem; color: var(--color-slate); display: flex; flex-direction: column; gap: var(--space-xs);">
              <li>✓ Free Shipping Over $200</li>
              <li>✓ Standard 30-Day Returns</li>
              <li>✓ Sustainable Fabrics Choice</li>
            </ul>
          </div>
        </aside>

        <!-- Product Listing Grid Area -->
        <main class="shop-main">
          <!-- Toolbar -->
          <div class="shop-toolbar">
            <button class="mobile-filter-trigger">Filter / Sort ☰</button>
            <span id="shop-items-count">${filtered.length} Items</span>
            
            <div class="shop-sort">
              <select class="sort-select">
                <option value="default">Sort: Recommended</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
              </select>
            </div>
          </div>

          <!-- Grid -->
          <div class="products-grid shop-grid">
            <!-- Dynamically Rendered -->
          </div>
        </main>
      </div>
    </div>
  `;

  // Attach Filter Listeners
  const sizeButtons = shopView.querySelectorAll('.size-btn');
  sizeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('active')) {
        btn.classList.remove('active');
        sizeFilter = '';
      } else {
        sizeButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        sizeFilter = btn.dataset.size;
      }
      applyFiltersAndSort();
    });
  });

  const sortSelect = shopView.querySelector('.sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      sortBy = e.target.value;
      applyFiltersAndSort();
    });
  }

  // Mobile Filter Drawer Toggling
  const mobileTrigger = shopView.querySelector('.mobile-filter-trigger');
  const sidebar = shopView.querySelector('.filter-sidebar');
  if (mobileTrigger && sidebar) {
    mobileTrigger.addEventListener('click', (e) => {
      sidebar.classList.toggle('active-mobile');
      e.stopPropagation();
    });

    // Close side filter on backdrop click if mobile active
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.filter-sidebar') && sidebar.classList.contains('active-mobile')) {
        sidebar.classList.remove('active-mobile');
      }
    });
  }

  // Run initial render
  applyFiltersAndSort();
}

// --- Dynamic View: Product Detail Page ---
function renderProductDetail(params) {
  router.switchView('product-view');
  const detailView = document.getElementById('product-view');

  const pId = params.id;
  const product = products.find(p => p.id === pId);

  if (!product) {
    detailView.innerHTML = `
      <div class="container" style="padding: var(--space-4xl) 0; text-align: center;">
        <h2>Product Not Found</h2>
        <p style="margin-top: var(--space-md);">The product you are looking for does not exist or has been discontinued.</p>
        <a href="#/shop" class="btn btn-primary" style="margin-top: var(--space-lg);">Back to Shop</a>
      </div>
    `;
    return;
  }

  let selectedSize = ''; // S, M, L etc

  detailView.innerHTML = `
    <div class="container">
      <div class="product-detail-layout">
        <!-- Gallery Images -->
        <div class="product-gallery">
          <div class="gallery-main">
            <img src="${product.images[0]}" alt="${product.title}" id="detail-main-img">
          </div>
          <div class="gallery-thumbs">
            ${product.images.map((img, idx) => `
              <div class="gallery-thumb ${idx === 0 ? 'active' : ''}" data-index="${idx}">
                <img src="${img}" alt="Angle view">
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Details Info Column -->
        <div class="product-detail-info">
          <div>
            <span class="detail-category">${product.category} collection</span>
            <h1 class="detail-title">${product.title}</h1>
          </div>

          <div class="detail-price">$${product.price.toFixed(2)}</div>

          <div class="detail-description">
            <p>${product.description}</p>
          </div>

          <!-- Size Selector -->
          <div class="detail-size-section">
            <div class="detail-size-header">
              <span>Select Size</span>
              <button class="size-guide-btn">Size Guide</button>
            </div>
            <div class="size-selector-row">
              ${product.sizes.map(size => `
                <button class="size-selector-btn" data-size="${size}">${size}</button>
              `).join('')}
            </div>
          </div>

          <!-- Add to Cart CTAs -->
          <div class="detail-actions">
            <button class="btn btn-primary btn-full add-bag-btn" disabled>Select A Size</button>
            <a href="#/shop" class="btn btn-secondary btn-full">Continue Shopping</a>
          </div>

          <!-- Accordions -->
          <div class="detail-accordions">
            <div class="accordion-item active">
              <div class="accordion-header">
                <span>Composition & Care</span>
                <span class="accordion-icon">+</span>
              </div>
              <div class="accordion-content">
                <ul style="list-style: square; padding-left: var(--space-lg); display: flex; flex-direction: column; gap: var(--space-2xs);">
                  ${product.details.map(d => `<li>${d}</li>`).join('')}
                </ul>
              </div>
            </div>

            <div class="accordion-item">
              <div class="accordion-header">
                <span>Shipping & Free Returns</span>
                <span class="accordion-icon">+</span>
              </div>
              <div class="accordion-content">
                <p>Enjoy free standard shipping on all orders over $200. Express shipping options are available at checkout. Returns are accepted within 30 days of purchase in original, unworn condition with tags attached.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Gallery Thumbnail Toggles
  const mainImage = document.getElementById('detail-main-img');
  const thumbs = detailView.querySelectorAll('.gallery-thumb');
  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      thumbs.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      const idx = parseInt(thumb.dataset.index);
      mainImage.src = product.images[idx];
    });
  });

  // Size Selector Active state and enabling Button
  const sizeBtns = detailView.querySelectorAll('.size-selector-btn');
  const addBagBtn = detailView.querySelector('.add-bag-btn');

  sizeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sizeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedSize = btn.dataset.size;
      
      if (addBagBtn) {
        addBagBtn.disabled = false;
        addBagBtn.textContent = 'Add to Bag';
      }
    });
  });

  // Add Bag Animation Logic
  if (addBagBtn) {
    addBagBtn.addEventListener('click', () => {
      if (!selectedSize) return;

      // Animate Loading state
      addBagBtn.classList.add('btn-loading');
      addBagBtn.disabled = true;

      setTimeout(() => {
        addBagBtn.classList.remove('btn-loading');
        addBagBtn.classList.add('btn-accent');
        addBagBtn.textContent = 'Added to Bag ✓';

        cart.addItem(product, selectedSize, 1);

        setTimeout(() => {
          addBagBtn.classList.remove('btn-accent');
          addBagBtn.textContent = 'Add to Bag';
          addBagBtn.disabled = false;
        }, 1500);

      }, 800);
    });
  }

  // Detail Accordion Toggles
  const accordionHeaders = detailView.querySelectorAll('.accordion-header');
  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.accordion-item');
      item.classList.toggle('active');
    });
  });

  // Size Guide modal placeholder
  const sizeGuideBtn = detailView.querySelector('.size-guide-btn');
  if (sizeGuideBtn) {
    sizeGuideBtn.addEventListener('click', () => {
      showToast("Standard sizing guide: XS (US 2), S (US 4-6), M (US 8-10), L (US 12-14), XL (US 16).");
    });
  }
}

// --- Dynamic View: Dedicated Shopping Cart Page ---
function renderCartPage() {
  router.switchView('cart-view');
  const cartView = document.getElementById('cart-view');

  const items = cart.getItems();

  if (items.length === 0) {
    cartView.innerHTML = `
      <div class="container" style="padding: var(--space-4xl) 0; text-align: center;">
        <h1 style="font-family: var(--font-serif); font-size: 2.5rem; text-transform: uppercase; margin-bottom: var(--space-md);">Your Shopping Bag</h1>
        <p style="color: var(--color-slate-light); margin-bottom: var(--space-xl);">There are currently no items in your cart.</p>
        <a href="#/shop" class="btn btn-primary">Start Shopping</a>
      </div>
    `;
    return;
  }

  cartView.innerHTML = `
    <div class="container">
      <h1 style="font-family: var(--font-serif); font-size: 2.25rem; text-transform: uppercase; padding: var(--space-3xl) 0 var(--space-md); border-bottom: 1px solid var(--color-border);">Shopping Bag</h1>

      <div class="cart-page-layout">
        <!-- Items Table -->
        <div>
          <div class="cart-table-header">
            <span>Product Details</span>
            <span>Size</span>
            <span>Quantity</span>
            <span>Total</span>
          </div>

          <div class="cart-items-list">
            ${items.map(item => `
              <div class="cart-page-item" data-id="${item.product.id}" data-size="${item.size}">
                <div class="cart-page-item-info">
                  <img src="${item.product.images[0]}" alt="${item.product.title}" class="cart-page-item-img">
                  <div class="cart-page-item-details">
                    <span class="cart-page-item-title">${item.product.title}</span>
                    <span class="cart-page-item-meta">Category: ${item.product.category}</span>
                    <button class="cart-page-item-remove" data-id="${item.product.id}" data-size="${item.size}">Remove</button>
                  </div>
                </div>

                <div data-label="Size" style="font-weight: var(--weight-medium);">${item.size}</div>

                <div data-label="Quantity">
                  <div class="quantity-control">
                    <button class="qty-btn dec" data-id="${item.product.id}" data-size="${item.size}">-</button>
                    <span class="qty-val">${item.quantity}</span>
                    <button class="qty-btn inc" data-id="${item.product.id}" data-size="${item.size}">+</button>
                  </div>
                </div>

                <div data-label="Total" class="cart-item-price">$${(item.product.price * item.quantity).toFixed(2)}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Order Summary Box -->
        <div>
          <div class="summary-box">
            <h3 class="summary-title">Summary</h3>
            <div class="summary-row">
              <span>Subtotal</span>
              <span>$${cart.getSubtotal().toFixed(2)}</span>
            </div>
            <div class="summary-row">
              <span>Estimated Shipping</span>
              <span>${cart.getShipping() === 0 ? 'FREE' : `$${cart.getShipping().toFixed(2)}`}</span>
            </div>
            <div class="summary-row">
              <span>Estimated Tax (8%)</span>
              <span>$${cart.getTax().toFixed(2)}</span>
            </div>
            <div class="summary-row total">
              <span>Total</span>
              <span>$${cart.getTotal().toFixed(2)}</span>
            </div>

            <a href="#/checkout" class="btn btn-primary btn-full" style="text-align: center;">Proceed to Checkout</a>
            <p style="font-size: 0.75rem; color: var(--color-slate-light); text-align: center; margin-top: var(--space-md);">Taxes and shipping calculated at checkout. Safe and secure checkout guarantees.</p>
          </div>
        </div>
      </div>
    </div>
  `;

  // Attach Event listeners inside Cart Page items
  attachCartPageItemListeners(cartView);
}

function attachCartPageItemListeners(container) {
  // Quantity Increase
  container.querySelectorAll('.qty-btn.inc').forEach(btn => {
    btn.addEventListener('click', () => {
      const { id, size } = btn.dataset;
      const item = cart.getItems().find(i => i.product.id === id && i.size === size);
      if (item) cart.updateQuantity(id, size, item.quantity + 1);
    });
  });

  // Quantity Decrease
  container.querySelectorAll('.qty-btn.dec').forEach(btn => {
    btn.addEventListener('click', () => {
      const { id, size } = btn.dataset;
      const item = cart.getItems().find(i => i.product.id === id && i.size === size);
      if (item) cart.updateQuantity(id, size, item.quantity - 1);
    });
  });

  // Remove Item
  container.querySelectorAll('.cart-page-item-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const { id, size } = btn.dataset;
      cart.removeItem(id, size);
      showToast("Item removed from bag.");
    });
  });
}

// --- Dynamic View: Checkout Flow ---
function renderCheckout() {
  router.switchView('checkout-view');
  const checkoutView = document.getElementById('checkout-view');

  const items = cart.getItems();

  if (items.length === 0) {
    checkoutView.innerHTML = `
      <div class="container" style="padding: var(--space-4xl) 0; text-align: center;">
        <h2>Checkout is Empty</h2>
        <p style="margin-top: var(--space-md);">Please add items to your shopping bag before checking out.</p>
        <a href="#/shop" class="btn btn-primary" style="margin-top: var(--space-lg);">Shop New Arrivals</a>
      </div>
    `;
    return;
  }

  // Enforce authentication for checkout
  if (!currentUser) {
    checkoutView.innerHTML = `
      <div class="container" style="padding: var(--space-4xl) 0; text-align: center;">
        <h2 style="font-family: var(--font-serif); font-size: 1.75rem; text-transform: uppercase;">Please Sign In</h2>
        <p style="margin-top: var(--space-md); color: var(--color-slate-light); margin-bottom: var(--space-lg);">You must be signed in to access checkout and place an order.</p>
        <button class="btn btn-primary open-auth-btn" style="margin-top: var(--space-lg); display: inline-flex;">Sign In / Create Account</button>
      </div>
    `;
    const openAuthBtn = checkoutView.querySelector('.open-auth-btn');
    if (openAuthBtn) {
      openAuthBtn.addEventListener('click', () => {
        document.getElementById('auth-modal').classList.add('active');
      });
    }
    return;
  }

  checkoutView.innerHTML = `
    <div class="container">
      <h1 style="font-family: var(--font-serif); font-size: 2.25rem; text-transform: uppercase; padding: var(--space-3xl) 0 var(--space-md); border-bottom: 1px solid var(--color-border);">Checkout</h1>

      <div class="checkout-layout">
        <!-- Interactive Multi-Step Checkout Accordion -->
        <div class="checkout-steps">
          
          <!-- Step 1: Shipping Details -->
          <div class="checkout-step active" id="step-shipping">
            <div class="checkout-step-header">
              <span class="step-number">1</span>
              <h3 class="step-title">Shipping Address</h3>
            </div>
            <div class="checkout-step-body">
              <form id="shipping-details-form">
                <div class="form-grid">
                  <div class="form-group">
                    <label class="form-label">First Name *</label>
                    <input type="text" class="form-input" required placeholder="John">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Last Name *</label>
                    <input type="text" class="form-input" required placeholder="Doe">
                  </div>
                  <div class="form-group full">
                    <label class="form-label">Email Address *</label>
                    <input type="email" class="form-input" required placeholder="john.doe@example.com">
                  </div>
                  <div class="form-group full">
                    <label class="form-label">Street Address *</label>
                    <input type="text" class="form-input" required placeholder="123 Fashion Blvd, Apt 4B">
                  </div>
                  <div class="form-group">
                    <label class="form-label">City *</label>
                    <input type="text" class="form-input" required placeholder="New York">
                  </div>
                  <div class="form-group">
                    <label class="form-label">State / Region *</label>
                    <input type="text" class="form-input" required placeholder="NY">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Postal Code *</label>
                    <input type="text" class="form-input" required placeholder="10001">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Phone Number *</label>
                    <input type="tel" class="form-input" required placeholder="+1 (555) 123-4567">
                  </div>
                </div>
                <button type="submit" class="btn btn-primary" style="margin-top: var(--space-xl); width: fit-content;">Continue to Payment</button>
              </form>
            </div>
          </div>

          <!-- Step 2: Payment Details -->
          <div class="checkout-step" id="step-payment">
            <div class="checkout-step-header">
              <span class="step-number">2</span>
              <h3 class="step-title">Payment Method</h3>
            </div>
            <div class="checkout-step-body">
              <div class="card-preview-container">
                <!-- Visual Card Graphic -->
                <div class="credit-card">
                  <div class="card-top">
                    <div class="card-chip"></div>
                    <span class="card-type">VISA</span>
                  </div>
                  <div class="card-number-display">•••• •••• •••• ••••</div>
                  <div class="card-bottom">
                    <div>
                      <span class="card-label">Card Holder</span>
                      <div class="card-val name-val">YOUR NAME</div>
                    </div>
                    <div>
                      <span class="card-label">Expires</span>
                      <div class="card-val exp-val">MM/YY</div>
                    </div>
                  </div>
                </div>
              </div>

              <form id="payment-details-form">
                <div class="form-grid">
                  <div class="form-group full">
                    <label class="form-label">Cardholder Name *</label>
                    <input type="text" class="form-input card-holder-input" required placeholder="John Doe">
                  </div>
                  <div class="form-group full">
                    <label class="form-label">Card Number *</label>
                    <input type="text" class="form-input card-number-input" required placeholder="4000 1234 5678 9010" maxlength="19">
                  </div>
                  <div class="form-group">
                    <label class="form-label">Expiration Date *</label>
                    <input type="text" class="form-input card-exp-input" required placeholder="MM/YY" maxlength="5">
                  </div>
                  <div class="form-group">
                    <label class="form-label">CVV / Security Code *</label>
                    <input type="password" class="form-input card-cvv-input" required placeholder="•••" maxlength="4">
                  </div>

                  <!-- Receipt File Upload Field -->
                  <div class="form-group full">
                    <label class="form-label">Upload Payment Receipt / Proof of Transfer (Optional)</label>
                    <div class="file-upload-container" id="receipt-upload-box">
                      <span class="file-upload-icon">📤</span>
                      <p class="file-upload-text">Drag and drop receipt file here, or click to upload</p>
                      <p class="file-upload-hint">Supports PNG, JPG, PDF (max 5MB)</p>
                      <input type="file" class="file-upload-input" id="receipt-file-input" accept="image/*,application/pdf">
                    </div>
                    <div class="file-preview" id="receipt-file-preview" style="display: none;">
                      <!-- preview elements dynamically injected -->
                    </div>
                  </div>
                </div>

                <div style="display: flex; gap: var(--space-sm); margin-top: var(--space-xl);">
                  <button type="button" class="btn btn-secondary back-shipping-btn">Back</button>
                  <button type="submit" class="btn btn-primary place-order-btn">Place Order ($${cart.getTotal().toFixed(2)})</button>
                </div>
              </form>
            </div>
          </div>

        </div>

        <!-- Order Summary Checklist -->
        <div>
          <div class="summary-box">
            <h3 class="summary-title" style="margin-bottom: var(--space-md);">Your Order</h3>
            
            <div style="max-height: 250px; overflow-y: auto; margin-bottom: var(--space-lg); border-bottom: 1px solid var(--color-border); padding-bottom: var(--space-sm);">
              ${items.map(item => `
                <div style="display: flex; gap: var(--space-sm); font-size: 0.85rem; margin-bottom: var(--space-sm);">
                  <img src="${item.product.images[0]}" alt="${item.product.title}" style="width: 48px; height: 60px; object-fit: cover;">
                  <div style="flex: 1; display:flex; flex-direction:column; justify-content: center;">
                    <span style="font-weight: var(--weight-medium); color: var(--color-onyx);">${item.product.title}</span>
                    <span style="color: var(--color-slate-light);">Size: ${item.size} x ${item.quantity}</span>
                  </div>
                  <div style="display: flex; align-items: center; font-weight: var(--weight-bold);">$${(item.product.price * item.quantity).toFixed(2)}</div>
                </div>
              `).join('')}
            </div>

            <div class="summary-row">
              <span>Subtotal</span>
              <span>$${cart.getSubtotal().toFixed(2)}</span>
            </div>
            <div class="summary-row">
              <span>Shipping</span>
              <span>${cart.getShipping() === 0 ? 'FREE' : `$${cart.getShipping().toFixed(2)}`}</span>
            </div>
            <div class="summary-row">
              <span>Tax (8%)</span>
              <span>$${cart.getTax().toFixed(2)}</span>
            </div>
            <div class="summary-row total" style="margin-bottom: 0;">
              <span>Total</span>
              <span>$${cart.getTotal().toFixed(2)}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;

  // Accordion Step Transition Logic
  const stepShipping = document.getElementById('step-shipping');
  const stepPayment = document.getElementById('step-payment');
  const shippingForm = document.getElementById('shipping-details-form');
  const paymentForm = document.getElementById('payment-details-form');

  if (shippingForm) {
    shippingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      // Transition to Payment Accordion
      stepShipping.classList.remove('active');
      stepPayment.classList.add('active');
      
      // Auto Scroll to Payment step
      setTimeout(() => {
        stepPayment.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300);
    });
  }

  const backBtn = checkoutView.querySelector('.back-shipping-btn');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      stepPayment.classList.remove('active');
      stepShipping.classList.add('active');
      
      setTimeout(() => {
        stepShipping.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300);
    });
  }

  // Interactive Card Visualizer Real-time Form sync
  if (paymentForm) {
    const cardHolderInput = paymentForm.querySelector('.card-holder-input');
    const cardNumberInput = paymentForm.querySelector('.card-number-input');
    const cardExpInput = paymentForm.querySelector('.card-exp-input');

    const nameVal = checkoutView.querySelector('.name-val');
    const numberDisplay = checkoutView.querySelector('.card-number-display');
    const expVal = checkoutView.querySelector('.exp-val');
    const cardType = checkoutView.querySelector('.card-type');

    cardHolderInput.addEventListener('input', (e) => {
      nameVal.textContent = e.target.value.toUpperCase() || 'YOUR NAME';
    });

    cardNumberInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      
      // Auto space every 4 digits
      let formatted = '';
      for (let i = 0; i < val.length; i++) {
        if (i > 0 && i % 4 === 0) formatted += ' ';
        formatted += val[i];
      }
      e.target.value = formatted;
      numberDisplay.textContent = formatted || '•••• •••• •••• ••••';

      // Detect card type (mock VISA vs MASTERCARD)
      if (val.startsWith('4')) {
        cardType.textContent = 'VISA';
      } else if (val.startsWith('5')) {
        cardType.textContent = 'MASTERCARD';
      } else {
        cardType.textContent = 'CARD';
      }
    });

    cardExpInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      if (val.length >= 2) {
        e.target.value = val.substring(0, 2) + '/' + val.substring(2, 4);
      } else {
        e.target.value = val;
      }
      expVal.textContent = e.target.value || 'MM/YY';
    });

    // File upload logic
    const fileInput = checkoutView.querySelector('#receipt-file-input');
    const uploadBox = checkoutView.querySelector('#receipt-upload-box');
    const previewContainer = checkoutView.querySelector('#receipt-file-preview');
    let uploadedFile = null;

    if (fileInput && uploadBox && previewContainer) {
      ['dragenter', 'dragover'].forEach(eventName => {
        uploadBox.addEventListener(eventName, (e) => {
          e.preventDefault();
          uploadBox.classList.add('dragover');
        });
      });

      ['dragleave', 'drop'].forEach(eventName => {
        uploadBox.addEventListener(eventName, (e) => {
          e.preventDefault();
          uploadBox.classList.remove('dragover');
        });
      });

      uploadBox.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
          handleFileSelection(files[0]);
        }
      });

      fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
          handleFileSelection(e.target.files[0]);
        }
      });

      function handleFileSelection(file) {
        if (file.size > 5 * 1024 * 1024) {
          showToast('File size exceeds the 5MB limit.');
          return;
        }

        uploadedFile = file;
        previewContainer.style.display = 'flex';
        const isImage = file.type.startsWith('image/');
        previewContainer.innerHTML = `
          ${isImage ? `<img src="${URL.createObjectURL(file)}" class="file-preview-img">` : '<span style="font-size: 1.5rem;">📄</span>'}
          <div style="flex: 1; min-width: 0;">
            <div class="file-preview-name" style="font-size: 0.75rem;">${file.name}</div>
            <div style="font-size: 0.65rem; color: var(--color-slate-light);">${(file.size / 1024).toFixed(1)} KB</div>
          </div>
          <button type="button" class="file-preview-remove" style="background: none; border: none; color: var(--color-error); font-weight: bold; cursor: pointer;">✕</button>
        `;

        previewContainer.querySelector('.file-preview-remove').addEventListener('click', () => {
          uploadedFile = null;
          fileInput.value = '';
          previewContainer.style.display = 'none';
        });
      }
    }

    // Handle Order Placement
    paymentForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const orderButton = paymentForm.querySelector('.place-order-btn');
      orderButton.disabled = true;
      orderButton.classList.add('btn-loading');
      orderButton.textContent = 'Processing Order...';

      try {
        let receiptUrl = null;
        let receiptKey = null;

        // Upload receipt to payment-uploads bucket if exists
        if (uploadedFile) {
          const { data: uploadData, error: uploadError } = await insforge.storage
            .from('payment-uploads')
            .uploadAuto(uploadedFile);

          if (uploadError) {
            showToast(`Receipt upload failed: ${uploadError.message}`);
            orderButton.disabled = false;
            orderButton.classList.remove('btn-loading');
            orderButton.textContent = `Place Order ($${cart.getTotal().toFixed(2)})`;
            return;
          }

          if (uploadData) {
            receiptUrl = uploadData.url;
            receiptKey = uploadData.key;
          }
        }

        const randomOrderId = 'AURA-' + Math.floor(100000 + Math.random() * 900000);
        
        const shippingForm = checkoutView.querySelector('#shipping-details-form');
        const address = {
          first_name: shippingForm.querySelector('input[placeholder="John"]').value,
          last_name: shippingForm.querySelector('input[placeholder="Doe"]').value,
          email: shippingForm.querySelector('input[type="email"]').value,
          street: shippingForm.querySelector('input[placeholder="123 Fashion Blvd, Apt 4B"]').value,
          city: shippingForm.querySelector('input[placeholder="New York"]').value,
          state: shippingForm.querySelector('input[placeholder="NY"]').value,
          postal_code: shippingForm.querySelector('input[placeholder="10001"]').value,
          phone: shippingForm.querySelector('input[placeholder="+1 (555) 123-4567"]').value
        };

        // Create order in DB
        const { error: orderError } = await insforge.database
          .from('orders')
          .insert([{
            id: randomOrderId,
            user_id: currentUser.id,
            status: 'Pending',
            subtotal: cart.getSubtotal(),
            shipping: cart.getShipping(),
            tax: cart.getTax(),
            total: cart.getTotal(),
            shipping_address: address,
            payment_method: 'Credit Card',
            payment_receipt_url: receiptUrl,
            payment_receipt_key: receiptKey
          }]);

        if (orderError) {
          showToast(`Failed to place order: ${orderError.message}`);
          orderButton.disabled = false;
          orderButton.classList.remove('btn-loading');
          orderButton.textContent = `Place Order ($${cart.getTotal().toFixed(2)})`;
          return;
        }

        // Insert items
        const itemsToInsert = items.map(item => ({
          order_id: randomOrderId,
          product_id: item.product.id,
          product_title: item.product.title,
          product_image: item.product.images[0],
          size: item.size,
          quantity: item.quantity,
          price: item.product.price
        }));

        const { error: itemsError } = await insforge.database
          .from('order_items')
          .insert(itemsToInsert);

        if (itemsError) {
          console.error('Failed to insert order items:', itemsError);
        }

        // Clear cart DB & Local
        await cart.clearCart();

        orderButton.classList.remove('btn-loading');
        orderButton.disabled = false;
        orderButton.textContent = `Place Order ($${cart.getTotal().toFixed(2)})`;

        // Show success modal
        showOrderConfirmationModal(randomOrderId);

      } catch (err) {
        console.error('Error during checkout:', err);
        showToast('An unexpected error occurred during checkout. Please try again.');
        orderButton.disabled = false;
        orderButton.classList.remove('btn-loading');
        orderButton.textContent = `Place Order ($${cart.getTotal().toFixed(2)})`;
      }
    });
  }
}

function showOrderConfirmationModal(orderId) {
  const modal = document.getElementById('confirmation-modal');
  if (!modal) return;

  const modalContainer = modal.querySelector('.modal-container');
  if (modalContainer) {
    modalContainer.innerHTML = `
      <div class="conf-modal">
        <div class="conf-success-icon">✓</div>
        <h2 style="font-family: var(--font-serif); font-size: 1.75rem; text-transform: uppercase;">Order Placed!</h2>
        <p style="color: var(--color-slate); font-size: 0.95rem;">Thank you for shopping at Aura Studio. Your order has been placed successfully.</p>
        <div class="conf-order-id">Order Reference: ${orderId}</div>
        <p style="font-size: 0.8rem; color: var(--color-slate-light);">A confirmation email containing shipment details is on its way to you.</p>
        <button class="btn btn-primary return-home-btn" style="margin-top: var(--space-md); width: 100%;">Return to Home</button>
      </div>
    `;

    const returnBtn = modalContainer.querySelector('.return-home-btn');
    if (returnBtn) {
      returnBtn.addEventListener('click', () => {
        modal.classList.remove('active');
        router.navigate('#/');
      });
    }
  }

  modal.classList.add('active');
}

// --- Toast Alert Notification Service ---
function showToast(message) {
  const toast = document.querySelector('.notification-toast');
  if (toast) {
    toast.textContent = message;
    toast.classList.add('active');

    // Auto dismiss
    setTimeout(() => {
      toast.classList.remove('active');
    }, 4000);
  }
}

// --- Dynamic View: User Profile Page & Order Tracking ---
async function renderProfilePage() {
  router.switchView('profile-view');
  const profileView = document.getElementById('profile-view');

  if (!currentUser) {
    profileView.innerHTML = `
      <div class="container" style="padding: var(--space-4xl) 0; text-align: center;">
        <h2 style="font-family: var(--font-serif); font-size: 1.75rem;">Access Denied</h2>
        <p style="margin-top: var(--space-md); color: var(--color-slate-light);">Please sign in to view your profile and order history.</p>
        <button class="btn btn-primary open-auth-btn" style="margin-top: var(--space-lg); display: inline-flex;">Sign In / Sign Up</button>
      </div>
    `;
    const openAuthBtn = profileView.querySelector('.open-auth-btn');
    if (openAuthBtn) {
      openAuthBtn.addEventListener('click', () => {
        document.getElementById('auth-modal').classList.add('active');
      });
    }
    return;
  }

  profileView.innerHTML = `
    <div class="container">
      <div class="profile-layout">
        <!-- Sidebar -->
        <aside class="profile-sidebar">
          <div class="profile-info-brief">
            <h3 style="font-size: 1.25rem; font-weight: var(--weight-bold); margin-bottom: var(--space-xs);">${currentUser.metadata?.name || 'Aura Client'}</h3>
            <p style="font-size: 0.85rem; color: var(--color-slate-light); margin-bottom: var(--space-lg);">${currentUser.email}</p>
          </div>
          <ul class="profile-menu">
            <li class="profile-menu-item active" data-section="orders">Orders History</li>
            <li class="profile-menu-item" data-section="settings">Account Settings</li>
          </ul>
          <button class="btn btn-secondary btn-full sign-out-btn" style="margin-top: var(--space-2xl);">Sign Out</button>
        </aside>

        <!-- Main Profile Body -->
        <main class="profile-main-content">
          <div id="profile-orders-section">
            <h2 class="profile-details-title" style="margin-bottom: var(--space-xl);">Your Orders</h2>
            <div class="loading-state" style="text-align: center; padding: var(--space-xl) 0;">
              <span>Loading order history...</span>
            </div>
          </div>
          <div id="profile-settings-section" style="display: none;">
            <h2 class="profile-details-title" style="margin-bottom: var(--space-xl);">Account Settings</h2>
            <div class="profile-details-card">
              <p style="font-size: 0.9rem; margin-bottom: var(--space-sm);"><strong>Email Address:</strong> ${currentUser.email}</p>
              <p style="font-size: 0.9rem; margin-bottom: var(--space-sm);"><strong>Full Name:</strong> ${currentUser.metadata?.name || 'Not provided'}</p>
              <p style="font-size: 0.9rem; margin-bottom: var(--space-sm);"><strong>Member Since:</strong> ${new Date(currentUser.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  `;

  // Bind menu item switching
  const menuItems = profileView.querySelectorAll('.profile-menu-item');
  menuItems.forEach(item => {
    item.addEventListener('click', () => {
      menuItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      const section = item.dataset.section;
      if (section === 'orders') {
        document.getElementById('profile-orders-section').style.display = 'block';
        document.getElementById('profile-settings-section').style.display = 'none';
      } else {
        document.getElementById('profile-orders-section').style.display = 'none';
        document.getElementById('profile-settings-section').style.display = 'block';
      }
    });
  });

  // Bind Sign Out
  profileView.querySelector('.sign-out-btn').addEventListener('click', async () => {
    await insforge.auth.signOut();
    currentUser = null;
    showToast('Successfully signed out.');
    updateProfileNavState();
    await cart.clearCart(); // clear cart on logout
    router.navigate('#/');
  });

  // Fetch and render orders
  const ordersSection = document.getElementById('profile-orders-section');
  try {
    const { data: orders, error } = await insforge.database
      .from('orders')
      .select('*')
      .eq('user_id', currentUser.id);
      
    if (error) throw error;

    if (!orders || orders.length === 0) {
      ordersSection.innerHTML = `
        <h2 class="profile-details-title" style="margin-bottom: var(--space-xl);">Your Orders</h2>
        <div style="text-align: center; padding: var(--space-3xl) 0; border: 1px dashed var(--color-border); background: var(--color-card-bg);">
          <span style="font-size: 2rem;">👜</span>
          <p style="margin-top: var(--space-md); color: var(--color-slate-light); margin-bottom: var(--space-md);">You haven't placed any orders yet.</p>
          <a href="#/shop" class="btn btn-primary" style="display: inline-flex;">Shop the Collection</a>
        </div>
      `;
      return;
    }

    // Sort orders by created_at descending
    orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const orderIds = orders.map(o => o.id);
    
    // Fetch all items for these orders
    const { data: items, error: itemsError } = await insforge.database
      .from('order_items')
      .select('*')
      .in('order_id', orderIds);

    if (itemsError) throw itemsError;

    // Render orders
    ordersSection.innerHTML = `
      <h2 class="profile-details-title" style="margin-bottom: var(--space-xl);">Your Orders</h2>
      <div class="orders-list">
        ${orders.map(order => {
          const matchingItems = items ? items.filter(i => i.order_id === order.id) : [];
          const orderDate = new Date(order.created_at).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          });
          
          const statusLower = order.status.toLowerCase();
          const badgeClass = statusLower === 'pending' ? 'pending' :
                             statusLower === 'processing' ? 'processing' :
                             statusLower === 'shipped' ? 'shipped' :
                             statusLower === 'delivered' ? 'delivered' : '';

          return `
            <div class="order-card">
              <div class="order-header">
                <div class="order-meta-info">
                  <div class="order-meta-group">
                    <span class="order-meta-label">Order Placed</span>
                    <span class="order-meta-val">${orderDate}</span>
                  </div>
                  <div class="order-meta-group">
                    <span class="order-meta-label">Total</span>
                    <span class="order-meta-val">$${Number(order.total).toFixed(2)}</span>
                  </div>
                  <div class="order-meta-group">
                    <span class="order-meta-label">Ship To</span>
                    <span class="order-meta-val">${order.shipping_address.first_name} ${order.shipping_address.last_name}</span>
                  </div>
                  <div class="order-meta-group">
                    <span class="order-meta-label">Order #</span>
                    <span class="order-meta-val" style="text-transform: uppercase;">${order.id}</span>
                  </div>
                </div>
                <span class="status-badge ${badgeClass}">${order.status}</span>
              </div>
              
              <div class="order-items-grid">
                ${matchingItems.map(item => `
                  <div class="order-item-row">
                    <img src="${item.product_image || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&q=80'}" alt="${item.product_title}" class="order-item-img">
                    <div class="order-item-details">
                      <span class="order-item-title">${item.product_title}</span>
                      <span class="order-item-meta">Size: ${item.size} | Qty: ${item.quantity}</span>
                    </div>
                    <span class="order-item-price">$${Number(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                `).join('')}
              </div>
              
              ${order.payment_receipt_url ? `
                <div style="margin-top: var(--space-sm); border-top: 1px solid var(--color-border-light); padding-top: var(--space-sm); display: flex; align-items: center; justify-content: space-between;">
                  <span style="font-size: 0.8rem; color: var(--color-slate-light);">Payment Receipt Uploaded</span>
                  <a href="${order.payment_receipt_url}" target="_blank" class="btn-text" style="font-size: 0.75rem;">View Receipt</a>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  } catch (err) {
    console.error('Error rendering orders history:', err);
    ordersSection.innerHTML = `<p style="color: var(--color-error);">Failed to load order history: ${err.message}</p>`;
  }
}
