import insforge from './insforge-client.js';
import products from './products.js';

class ShoppingCart {
  constructor() {
    this.items = [];
    this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      const stored = localStorage.getItem('aura_cart');
      this.items = stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Error loading cart from localStorage:', e);
      this.items = [];
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem('aura_cart', JSON.stringify(this.items));
      // Dispatch custom event to notify UI
      document.dispatchEvent(new CustomEvent('cartUpdated', { detail: this }));
    } catch (e) {
      console.error('Error saving cart to localStorage:', e);
    }
  }

  getItems() {
    return this.items;
  }

  getItemCount() {
    return this.items.reduce((total, item) => total + item.quantity, 0);
  }

  // Synchronize local cart with InsForge cart database
  async syncWithDatabase() {
    try {
      const { data: { user } } = await insforge.auth.getUser();
      if (!user) return;

      // 1. If we have local items, upload them to the database
      if (this.items.length > 0) {
        for (const item of this.items) {
          // InsForge database inserts take an array
          await insforge.database
            .from('cart_items')
            .upsert([{
              user_id: user.id,
              product_id: item.product.id,
              size: item.size,
              quantity: item.quantity
            }]);
        }
      }

      // 2. Fetch all cart items for this user from the database
      const { data: dbItems, error } = await insforge.database
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching cart from InsForge database:', error);
        return;
      }

      if (dbItems) {
        // Map database product_id back to actual product object
        this.items = dbItems.map(dbItem => {
          const product = products.find(p => p.id === dbItem.product_id);
          if (product) {
            return {
              product,
              size: dbItem.size,
              quantity: dbItem.quantity
            };
          }
          return null;
        }).filter(Boolean);

        this.saveToStorage();
      }
    } catch (err) {
      console.error('Unexpected error during cart DB sync:', err);
    }
  }

  async addItem(product, size = 'M', quantity = 1) {
    if (!product) return;

    // Check if the exact product ID and size combination is already in the cart
    const existingIndex = this.items.findIndex(
      item => item.product.id === product.id && item.size === size
    );

    let newQuantity = quantity;
    if (existingIndex > -1) {
      this.items[existingIndex].quantity += quantity;
      newQuantity = this.items[existingIndex].quantity;
    } else {
      this.items.push({
        product,
        size,
        quantity
      });
    }

    this.saveToStorage();

    // If authenticated, sync this item addition with the DB
    try {
      const { data: { user } } = await insforge.auth.getUser();
      if (user) {
        await insforge.database
          .from('cart_items')
          .upsert([{
            user_id: user.id,
            product_id: product.id,
            size: size,
            quantity: newQuantity
          }]);
      }
    } catch (err) {
      console.error('Error syncing cart item addition to DB:', err);
    }
  }

  async updateQuantity(productId, size, quantity) {
    const index = this.items.findIndex(
      item => item.product.id === productId && item.size === size
    );

    if (index > -1) {
      const newQty = parseInt(quantity);
      if (isNaN(newQty) || newQty <= 0) {
        await this.removeItem(productId, size);
      } else {
        this.items[index].quantity = newQty;
        this.saveToStorage();

        // If authenticated, sync update with the DB
        try {
          const { data: { user } } = await insforge.auth.getUser();
          if (user) {
            await insforge.database
              .from('cart_items')
              .update({ quantity: newQty })
              .eq('user_id', user.id)
              .eq('product_id', productId)
              .eq('size', size);
          }
        } catch (err) {
          console.error('Error syncing cart item update to DB:', err);
        }
      }
    }
  }

  async removeItem(productId, size) {
    this.items = this.items.filter(
      item => !(item.product.id === productId && item.size === size)
    );
    this.saveToStorage();

    // If authenticated, sync deletion with the DB
    try {
      const { data: { user } } = await insforge.auth.getUser();
      if (user) {
        await insforge.database
          .from('cart_items')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId)
          .eq('size', size);
      }
    } catch (err) {
      console.error('Error syncing cart item deletion to DB:', err);
    }
  }

  async clearCart() {
    this.items = [];
    this.saveToStorage();

    // If authenticated, clear all user items from the DB
    try {
      const { data: { user } } = await insforge.auth.getUser();
      if (user) {
        await insforge.database
          .from('cart_items')
          .delete()
          .eq('user_id', user.id);
      }
    } catch (err) {
      console.error('Error clearing cart from DB:', err);
    }
  }

  getSubtotal() {
    return this.items.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    );
  }

  getShipping() {
    const subtotal = this.getSubtotal();
    if (subtotal === 0) return 0;
    // Free shipping over $200
    return subtotal >= 200 ? 0 : 15.00;
  }

  getTax() {
    // 8% tax rate
    return this.getSubtotal() * 0.08;
  }

  getTotal() {
    return this.getSubtotal() + this.getShipping() + this.getTax();
  }
}

// Instantiate and export a single global cart instance
const cart = new ShoppingCart();
export default cart;
export { cart };
