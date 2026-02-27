/**
 * WASSIM'S TRUMPET - Cart Manager
 * Manages shopping cart state via localStorage
 */

const CartManager = (() => {
  const STORAGE_KEY = 'wassim_trumpet_cart';

  // Load cart from localStorage
  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  // Save cart to localStorage
  function save(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  // Get all items
  function getItems() {
    return load();
  }

  // Add item to cart
  function addItem(product) {
    const cart = load();
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      existing.qty = Math.min(existing.qty + (product.qty || 1), 10);
    } else {
      cart.push({ ...product, qty: product.qty || 1 });
    }
    save(cart);
    updateBadge();
    showToast(`🎺 "${product.name}" ajouté au panier !`, 'success');
    return cart;
  }

  // Remove item
  function removeItem(id) {
    let cart = load().filter(item => item.id !== id);
    save(cart);
    updateBadge();
    return cart;
  }

  // Update quantity
  function updateQty(id, qty) {
    const cart = load();
    const item = cart.find(i => i.id === id);
    if (item) {
      if (qty <= 0) return removeItem(id);
      item.qty = Math.min(qty, 10);
    }
    save(cart);
    updateBadge();
    return cart;
  }

  // Clear entire cart
  function clearCart() {
    save([]);
    updateBadge();
  }

  // Get total count
  function getTotalCount() {
    return load().reduce((sum, item) => sum + item.qty, 0);
  }

  // Get subtotal
  function getSubtotal() {
    return load().reduce((sum, item) => sum + (item.price * item.qty), 0);
  }

  // Update navbar badge
  function updateBadge() {
    const count = getTotalCount();
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  // Initialize badge on page load
  function init() {
    document.addEventListener('DOMContentLoaded', () => {
      updateBadge();
    });
  }

  return { getItems, addItem, removeItem, updateQty, clearCart, getTotalCount, getSubtotal, updateBadge, init };
})();

CartManager.init();
