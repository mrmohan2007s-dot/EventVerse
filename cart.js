// ╔══════════════════════════════════════════╗
// ║     EventVerse — Shared Cart Utility     ║
// ║  Include this in every page that needs   ║
// ║  cart functionality via:                 ║
// ║  <script src="/cart.js"></script>        ║
// ╚══════════════════════════════════════════╝

const Cart = (() => {
  const KEY = 'ev_cart';

  function getAll() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  }

  function save(items) {
    localStorage.setItem(KEY, JSON.stringify(items));
    updateAllBadges();
  }

  function add(event) {
    const items = getAll();
    if (items.find(i => i.id === event.id)) return false; // already in cart
    items.push({ ...event, addedAt: new Date().toISOString() });
    save(items);
    return true;
  }

  function remove(eventId) {
    save(getAll().filter(i => i.id !== eventId));
  }

  function isInCart(eventId) {
    return getAll().some(i => i.id === eventId);
  }

  function count() {
    return getAll().length;
  }

  function clear() {
    localStorage.removeItem(KEY);
    updateAllBadges();
  }

  function updateAllBadges() {
    const c = count();
    document.querySelectorAll('.cart-badge').forEach(el => {
      el.textContent = c;
      el.style.display = c > 0 ? 'flex' : 'none';
    });
    document.querySelectorAll('.cart-count-text').forEach(el => {
      el.textContent = c;
    });
  }

  // Call on page load
  document.addEventListener('DOMContentLoaded', updateAllBadges);

  return { getAll, add, remove, isInCart, count, clear, updateAllBadges };
})();