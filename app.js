/**
 * BEUShareBox — app.js
 * Mini Social Media Product Sharing Platform
 * Pure Vanilla JavaScript, no frameworks or libraries.
 *
 * Architecture:
 *  - State     : products[] array kept in memory + localStorage
 *  - Rendering : Full re-render on every state change (simple & clear)
 *  - Modules   : Each responsibility is its own function
 */

'use strict';

/* ============================================================
   STATE
   ============================================================ */

/** @type {Array<Product>} In-memory product list */
let products = [];

/** Currently active category filter */
let activeCategory = 'all';

/** Current search query */
let searchQuery = '';

/* ============================================================
   LOCAL STORAGE HELPERS
   ============================================================ */

const STORAGE_KEY = 'beu_sharebox_products';

/**
 * Load products from localStorage.
 * Returns an empty array if nothing is saved yet.
 */
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn('BEUShareBox: Could not parse localStorage data.', e);
    return [];
  }
}

/**
 * Persist the current products array to localStorage.
 */
function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

/* ============================================================
   UNIQUE ID GENERATOR
   ============================================================ */

/**
 * Generate a simple unique ID string.
 * @returns {string}
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ============================================================
   DATE FORMATTING
   ============================================================ */

/**
 * Format an ISO date string into a human-readable short form.
 * @param {string} isoString
 * @returns {string}
 */
function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

/* ============================================================
   STATS
   ============================================================ */

/**
 * Recalculate and update the header stats (total products & total likes).
 */
function updateStats() {
  const totalProducts = products.length;
  const totalLikes    = products.reduce((sum, p) => sum + p.likes, 0);

  document.getElementById('total-products').textContent = totalProducts;
  document.getElementById('total-likes').textContent    = totalLikes;
}

/* ============================================================
   FILTERING LOGIC
   ============================================================ */

/**
 * Filter the products array by the active category and search query.
 * Uses Array.filter() as required.
 * @returns {Array<Product>}
 */
function getFilteredProducts() {
  return products.filter(product => {
    // Category filter
    const categoryMatch =
      activeCategory === 'all' || product.category === activeCategory;

    // Search filter — checks title, description, and category (case-insensitive)
    const lowerQuery = searchQuery.toLowerCase().trim();
    const searchMatch =
      lowerQuery === '' ||
      product.title.toLowerCase().includes(lowerQuery) ||
      product.description.toLowerCase().includes(lowerQuery) ||
      product.category.toLowerCase().includes(lowerQuery);

    return categoryMatch && searchMatch;
  });
}

/* ============================================================
   FORM VALIDATION
   ============================================================ */

/**
 * Validate the add-product form.
 * Shows inline error messages for each invalid field.
 * @returns {boolean} true if all fields are valid
 */
function validateForm(title, description, price, category) {
  let valid = true;

  // Clear previous errors
  clearErrors();

  if (!title || title.trim().length < 2) {
    showError('error-title', 'Title must be at least 2 characters.');
    valid = false;
  }

  if (!description || description.trim().length < 5) {
    showError('error-description', 'Description must be at least 5 characters.');
    valid = false;
  }

  if (price === '' || isNaN(price) || Number(price) < 0) {
    showError('error-price', 'Please enter a valid price (≥ 0).');
    valid = false;
  }

  if (!category) {
    showError('error-category', 'Please select a category.');
    valid = false;
  }

  return valid;
}

/** Display an error message in the given element. */
function showError(elementId, message) {
  const el = document.getElementById(elementId);
  if (el) el.textContent = message;
}

/** Clear all form error messages. */
function clearErrors() {
  ['error-title', 'error-description', 'error-price', 'error-category']
    .forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '';
    });
}

/* ============================================================
   ADD PRODUCT
   ============================================================ */

/**
 * Handle the product form submit event.
 * Validates, creates a new product object, saves, and re-renders.
 * @param {SubmitEvent} e
 */
function handleFormSubmit(e) {
  e.preventDefault();

  const form        = e.currentTarget;
  const title       = form.title.value;
  const description = form.description.value;
  const price       = form['price'].value;       // 'price' is a reserved word on form
  const category    = form.category.value;

  // Guard: validate before adding
  if (!validateForm(title, description, price, category)) return;

  /** @type {Product} */
  const newProduct = {
    id:          generateId(),
    title:       title.trim(),
    description: description.trim(),
    price:       parseFloat(Number(price).toFixed(2)),
    category:    category,
    likes:       0,
    likedByUser: false,   // simple "user liked" flag (no auth needed)
    comments:    [],
    createdAt:   new Date().toISOString()
  };

  // Prepend so newest products appear first
  products.unshift(newProduct);
  saveToStorage();
  renderProducts();
  updateStats();

  form.reset();
  clearErrors();
}

/* ============================================================
   LIKE PRODUCT
   ============================================================ */

/**
 * Toggle like for a product identified by id.
 * Users can like only once (flag stored per product).
 * @param {string} productId
 */
function likeProduct(productId) {
  const product = products.find(p => p.id === productId);
  if (!product || product.likedByUser) return; // already liked

  product.likes       += 1;
  product.likedByUser  = true;

  saveToStorage();
  renderProducts();
  updateStats();
}

/* ============================================================
   DELETE PRODUCT
   ============================================================ */

/**
 * Delete a product after user confirmation.
 * @param {string} productId
 */
function deleteProduct(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  // confirmation() as required by the spec
  const confirmed = window.confirm(
    `Are you sure you want to delete "${product.title}"?\nThis action cannot be undone.`
  );

  if (!confirmed) return;

  // Remove from array using filter
  products = products.filter(p => p.id !== productId);
  saveToStorage();
  renderProducts();
  updateStats();
}

/* ============================================================
   COMMENTS
   ============================================================ */

/**
 * Add a comment to a product.
 * @param {string} productId
 * @param {string} text
 */
function addComment(productId, text) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const trimmed = text.trim();
  if (!trimmed) return; // silent guard

  product.comments.push({
    id:        generateId(),
    text:      trimmed,
    createdAt: new Date().toISOString()
  });

  saveToStorage();
  // Re-render only the comment list for this card (no full re-render needed)
  refreshCommentList(productId);
}

/**
 * Refresh only the comment list inside a card (avoids full page re-render).
 * @param {string} productId
 */
function refreshCommentList(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const listEl = document.getElementById(`comment-list-${productId}`);
  if (!listEl) return;

  listEl.innerHTML = buildCommentListHTML(product.comments);
}

/**
 * Build HTML for the comment list of a product.
 * @param {Array} comments
 * @returns {string}
 */
function buildCommentListHTML(comments) {
  if (comments.length === 0) {
    return '<p class="no-comments">No comments yet. Be the first! 💬</p>';
  }

  return comments
    .map(c => `
      <div class="comment-item">
        <span>${escapeHTML(c.text)}</span>
        <time datetime="${c.createdAt}">${formatDate(c.createdAt)}</time>
      </div>
    `)
    .join('');
}

/* ============================================================
   SECURITY HELPER
   ============================================================ */

/**
 * Escape user-provided strings to prevent XSS.
 * @param {string} str
 * @returns {string}
 */
function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

/* ============================================================
   RENDERING
   ============================================================ */

/**
 * Build the HTML for a single product card.
 * @param {Product} product
 * @returns {string}
 */
function buildProductCardHTML(product) {
  const likedClass  = product.likedByUser ? 'liked' : '';
  const likedTitle  = product.likedByUser ? 'You already liked this' : 'Like this product';
  const commentCount = product.comments.length;

  return `
    <article class="product-card" role="listitem" data-id="${product.id}">

      <!-- Card Header -->
      <div class="card-header">
        <h3 class="card-title">${escapeHTML(product.title)}</h3>
        <span class="category-badge">${escapeHTML(product.category)}</span>
      </div>

      <!-- Description -->
      <p class="card-description">${escapeHTML(product.description)}</p>

      <!-- Meta (price + date) -->
      <div class="card-meta">
        <span class="card-price">₺${product.price.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</span>
        <span class="card-date">📅 ${formatDate(product.createdAt)}</span>
      </div>

      <!-- Action Buttons -->
      <div class="card-actions">
        <!-- Like Button -->
        <button
          class="action-btn like-btn ${likedClass}"
          data-action="like"
          data-id="${product.id}"
          title="${likedTitle}"
          ${product.likedByUser ? 'disabled' : ''}
          aria-label="${likedTitle}"
        >
          ❤️ ${product.likes}
        </button>

        <!-- Comment Toggle -->
        <button
          class="action-btn comment-toggle-btn"
          data-action="toggle-comments"
          data-id="${product.id}"
          aria-expanded="false"
          aria-controls="comment-section-${product.id}"
        >
          💬 ${commentCount}
        </button>

        <!-- Delete Button -->
        <button
          class="action-btn delete-btn"
          data-action="delete"
          data-id="${product.id}"
          aria-label="Delete ${escapeHTML(product.title)}"
        >
          🗑️ Delete
        </button>
      </div>

      <!-- Comment Section (hidden by default, toggled via JS) -->
      <div class="comment-section" id="comment-section-${product.id}" role="region" aria-label="Comments">
        <div class="comment-list" id="comment-list-${product.id}">
          ${buildCommentListHTML(product.comments)}
        </div>
        <div class="comment-form-row">
          <input
            type="text"
            class="comment-input"
            id="comment-input-${product.id}"
            placeholder="Write a comment…"
            aria-label="Add a comment"
            maxlength="300"
          />
          <button
            class="comment-submit-btn"
            data-action="add-comment"
            data-id="${product.id}"
            aria-label="Post comment"
          >Post</button>
        </div>
      </div>

    </article>
  `;
}

/**
 * Main render function.
 * Applies current filters and rebuilds the product grid DOM.
 */
function renderProducts() {
  const listEl    = document.getElementById('product-list');
  const emptyEl   = document.getElementById('empty-state');
  const filtered  = getFilteredProducts();

  if (filtered.length === 0) {
    listEl.innerHTML = '';
    emptyEl.removeAttribute('hidden');
    return;
  }

  emptyEl.setAttribute('hidden', '');
  listEl.innerHTML = filtered.map(buildProductCardHTML).join('');
}

/* ============================================================
   EVENT DELEGATION — Product Grid
   ============================================================ */

/**
 * Handle all click/input events inside the product grid via delegation.
 * @param {Event} e
 */
function handleProductListEvent(e) {
  const target = e.target;

  // Like button
  if (target.matches('[data-action="like"]')) {
    const id = target.dataset.id;
    target.classList.add('like-pop'); // pop animation class
    likeProduct(id);
    return;
  }

  // Toggle comment section
  if (target.matches('[data-action="toggle-comments"]')) {
    const id      = target.dataset.id;
    const section = document.getElementById(`comment-section-${id}`);
    if (!section) return;
    const isOpen = section.classList.toggle('open');
    target.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      // Focus comment input for accessibility
      const input = document.getElementById(`comment-input-${id}`);
      if (input) input.focus();
    }
    return;
  }

  // Delete button
  if (target.matches('[data-action="delete"]')) {
    deleteProduct(target.dataset.id);
    return;
  }

  // Add comment (post button)
  if (target.matches('[data-action="add-comment"]')) {
    const id    = target.dataset.id;
    const input = document.getElementById(`comment-input-${id}`);
    if (!input || !input.value.trim()) return;
    addComment(id, input.value);
    input.value = '';
    input.focus();
    return;
  }
}

/**
 * Allow pressing Enter in a comment input to submit.
 * @param {KeyboardEvent} e
 */
function handleCommentInputKeydown(e) {
  if (e.key !== 'Enter') return;
  const input = e.target;
  if (!input.classList.contains('comment-input')) return;

  const id = input.id.replace('comment-input-', '');
  if (!input.value.trim()) return;
  addComment(id, input.value);
  input.value = '';
}

/* ============================================================
   CATEGORY FILTER
   ============================================================ */

/**
 * Handle category filter button clicks.
 * @param {MouseEvent} e
 */
function handleCategoryFilter(e) {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;

  // Update active button styling
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  activeCategory = btn.dataset.category;
  renderProducts();
}

/* ============================================================
   SEARCH
   ============================================================ */

/**
 * Handle search input event (fires on every keystroke).
 * @param {InputEvent} e
 */
function handleSearch(e) {
  searchQuery = e.target.value;
  renderProducts();
}

/* ============================================================
   INITIALISATION
   ============================================================ */

/**
 * Bootstrap the application:
 * 1. Load products from localStorage
 * 2. Render product grid
 * 3. Update header stats
 * 4. Attach all event listeners
 */
function init() {
  // 1. Load persisted data
  products = loadFromStorage();

  // 2 & 3. Render + stats
  renderProducts();
  updateStats();

  // 4. Event listeners
  const form        = document.getElementById('product-form');
  const listEl      = document.getElementById('product-list');
  const filterArea  = document.getElementById('category-filters');
  const searchInput = document.getElementById('search-input');

  form       .addEventListener('submit',  handleFormSubmit);
  listEl     .addEventListener('click',   handleProductListEvent);
  listEl     .addEventListener('keydown', handleCommentInputKeydown);
  filterArea .addEventListener('click',   handleCategoryFilter);
  searchInput.addEventListener('input',   handleSearch);
}

// Run after DOM is ready
document.addEventListener('DOMContentLoaded', init);
