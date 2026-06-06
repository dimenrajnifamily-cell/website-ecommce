class Router {
  constructor() {
    this.routes = {};
    this.activeContainer = null;
    
    // Listen for hash change and initial page load
    window.addEventListener('hashchange', () => this.handleRoute());
    window.addEventListener('load', () => this.handleRoute());
  }

  // Register a route handler callback
  on(path, callback) {
    this.routes[path] = callback;
  }

  // Programmatic navigation helper
  navigate(hashPath) {
    window.location.hash = hashPath;
  }

  // Parse path and query parameters
  handleRoute() {
    const rawHash = window.location.hash || '#/';
    
    // Split path and query parameters, e.g. "#/product?id=123" -> ["#/product", "id=123"]
    const [hashPath, queryString] = rawHash.split('?');
    
    // Normalize path. "#/" -> "/", "#/shop" -> "/shop"
    let path = hashPath.substring(1);
    if (!path.startsWith('/')) {
      path = '/' + path;
    }
    
    // Parse query params
    const params = {};
    if (queryString) {
      const pairs = queryString.split('&');
      for (const pair of pairs) {
        const [key, value] = pair.split('=');
        if (key) {
          params[key] = decodeURIComponent(value || '');
        }
      }
    }

    // Update active nav links in header based on path
    this.updateActiveNavLink(path, params);

    // Close mobile menu if open
    document.body.classList.remove('mobile-nav-active');

    // Run transition and call registered callback
    const routeHandler = this.routes[path] || this.routes['/']; // Fallback to home
    
    if (routeHandler) {
      routeHandler(params);
    }
  }

  updateActiveNavLink(path, params) {
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      
      // Match active routes (e.g. matching category tabs)
      if (href === rawHashMatch(path, params)) {
        link.classList.add('active');
      }
    });
  }

  // Switch view container with fade transitions
  switchView(containerId) {
    const nextContainer = document.getElementById(containerId);
    if (!nextContainer) return;

    const containers = document.querySelectorAll('.view-container');
    
    // Smooth fade transition
    containers.forEach(container => {
      if (container !== nextContainer && container.classList.contains('active')) {
        container.classList.remove('active');
      }
    });

    // Make next active
    nextContainer.classList.add('active');
    
    // Scroll window back to top on page navigation
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

// Utility to match navigation URLs
function rawHashMatch(path, params) {
  if (path === '/') return '#/';
  if (path === '/shop') {
    if (params.category === 'women') return '#/shop?category=women';
    if (params.category === 'men') return '#/shop?category=men';
    return '#/shop';
  }
  if (path === '/cart') return '#/cart';
  if (path === '/checkout') return '#/checkout';
  if (path === '/profile') return '#/profile';
  return '';
}

const router = new Router();
export default router;
export { router };
