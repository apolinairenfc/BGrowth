/**
 * =====================================================
 * SERVICE API - BGROWTH E-COMMERCE
 * =====================================================
 * Centralise toutes les requêtes API vers le backend Symfony
 * Gère l'authentification, les erreurs et les headers automatiquement
 * =====================================================
 */

// Configuration de base - URL du serveur backend Symfony
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

/**
 * Génère les headers HTTP avec le token d'authentification si disponible
 * @returns {Object} Headers pour les requêtes API
 */
const TOKEN_EXPIRY_SECONDS = 86400;

const parseToken = (token) => {
  try {
    const decoded = atob(token);
    const parts = decoded.split(':');
    if (parts.length !== 4) return null;
    const timestamp = parseInt(parts[2], 10);
    if (!Number.isFinite(timestamp)) return null;
    return { timestamp };
  } catch {
    return null;
  }
};

const getValidToken = () => {
  const token = localStorage.getItem('authToken');
  if (!token) return null;
  const parsed = parseToken(token);
  if (!parsed) {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    return null;
  }
  const now = Math.floor(Date.now() / 1000);
  if (now - parsed.timestamp > TOKEN_EXPIRY_SECONDS) {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    return null;
  }
  return token;
};

const getAuthHeaders = () => {
  const token = getValidToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

const getAdminHeaders = () => {
  let admin = null;
  try {
    admin = JSON.parse(localStorage.getItem('admin') || 'null');
  } catch {
    admin = null;
  }
  return {
    'Content-Type': 'application/json',
    ...(admin?.token && { 'Authorization': `Bearer ${admin.token}` })
  };
};

const formatVariantLabel = (variant) => {
  if (!variant) return null;
  const label = variant.type === 'size' ? 'Taille' : 'Goût';
  return `${label}: ${variant.value}`;
};

/**
 * Fonction utilitaire pour effectuer des requêtes API uniformes
 * Gère automatiquement les erreurs et l'authentification
 * @param {string} endpoint - L'endpoint de l'API (ex: '/api/products')
 * @param {Object} options - Options de la requête (method, body, etc.)
 * @returns {Promise} Réponse JSON de l'API
 */
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: getAuthHeaders(),
    ...options
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    
    if (!response.ok) {
      const details = Array.isArray(data.errors) ? data.errors.join(' ') : null;
      throw new Error(data.error || data.message || details || `Erreur HTTP: ${response.status}`);
    }
    
    return data;
  } catch (error) {
    console.error('🔴 Erreur API:', error);
    throw error;
  }
};

const adminRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: getAdminHeaders(),
    ...options
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || `Erreur HTTP: ${response.status}`);
    }
    
    return data;
  } catch (error) {
    console.error('🔴 Erreur API admin:', error);
    throw error;
  }
};

// =====================================================
// 🔐 SERVICES D'AUTHENTIFICATION
// =====================================================
export const authAPI = {
  // Connexion utilisateur - retourne le token JWT
  login: async (credentials) => {
    const response = await apiRequest('/api/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    
    // Si connexion réussie, synchroniser le panier local
    if (response.token) {
      localStorage.setItem('authToken', response.token);
      if (response.user) {
        localStorage.setItem('user', JSON.stringify(response.user));
      }
      
      // Synchroniser le panier local avec le backend
      try {
        await cartAPI.syncWithBackend();
      } catch {
        // No-op: la connexion reste valide même si la sync échoue.
      }
    }
    
    return response;
  },
  
  // Inscription nouvel utilisateur
  register: async (userData) => {
    const response = await apiRequest('/api/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });

    if (response.token) {
      localStorage.setItem('authToken', response.token);
      if (response.user) {
        localStorage.setItem('user', JSON.stringify(response.user));
      }
      try {
        await cartAPI.syncWithBackend();
      } catch {
        // No-op: l'inscription reste valide même si la sync échoue.
      }
    }

    return response;
  },
  
  // Déconnexion - nettoie le localStorage
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    // Ne pas vider le panier local pour permettre à l'utilisateur de continuer ses achats
  }
};

// =====================================================
// 👤 SERVICES PROFIL UTILISATEUR
// =====================================================
export const profileAPI = {
  getMe: () => apiRequest('/api/me'),
  updateMe: (payload) => apiRequest('/api/me', {
    method: 'PATCH',
    body: JSON.stringify(payload)
  })
};

// =====================================================
// 🛍️ SERVICES PRODUITS ET CATALOGUE
// =====================================================
export const productsAPI = {
  // Récupère tous les produits avec filtres/pagination
  // Utilise l'endpoint public /products (plus complet que /api/products)
  getAll: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/products${queryString ? `?${queryString}` : ''}`);
  },
  
  // Récupère un produit par son ID
  getById: (id) => apiRequest(`/products/${id}`),
  
  // Récupère toutes les catégories (pour les filtres)
  getCategories: () => apiRequest('/api/categories'),
  
  // Récupère les catégories avec sous-catégories pour la sidebar navigation
  getCategoriesForSidebar: () => apiRequest('/api/categories/sidebar'),

  // Suggestions rapides pour l'autocomplete
  suggest: (query, limit = 6) => apiRequest(`/api/products/suggest?q=${encodeURIComponent(query)}&limit=${limit}`)
};

// =====================================================
// 🏠 SERVICES PAGE D'ACCUEIL
// =====================================================
export const homeAPI = {
  // Produits mis en avant sur la homepage
  getFeaturedProducts: () => apiRequest('/api/home/featured-products'),
  
  // Catégories avec leurs produits pour affichage homepage
  getCategoriesWithProducts: () => apiRequest('/api/home/categories-products')
};

// =====================================================
// 🛒 SERVICES PANIER D'ACHAT (HYBRIDE LOCAL/BACKEND)
// =====================================================

// Gestion du panier local (localStorage)
const localCartAPI = {
  getItems: () => {
    try {
      const cart = localStorage.getItem('guest_cart');
      return cart ? JSON.parse(cart) : [];
    } catch {
      return [];
    }
  },
  
  saveItems: (items) => {
    localStorage.setItem('guest_cart', JSON.stringify(items));
  },
  
  addItem: async (productId, quantity = 1, variant = null) => {
    // Récupérer les infos du produit pour le panier local
    const product = await productsAPI.getById(productId);
    const items = localCartAPI.getItems();
    
    const variantId = variant?.id ?? null;
    const existingItem = items.find(item => item.product_id === productId && (item.variant_id ?? null) === variantId);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      const unitPrice = variant?.price ?? product.price;
      items.push({
        id: Date.now(), // ID temporaire
        product_id: productId,
        product: {
          id: product.id,
          name: product.name,
          price: product.price,
          image_url: product.image_url
        },
        variant_id: variantId,
        variant_label: variant ? formatVariantLabel(variant) : null,
        variant: variant
          ? {
              id: variant.id,
              type: variant.type,
              value: variant.value,
              stock_quantity: variant.stock_quantity,
              price_override: variant.price ?? null
            }
          : null,
        quantity,
        price: unitPrice
      });
    }
    
    localCartAPI.saveItems(items);
    return { success: true };
  },
  
  updateItem: (itemId, quantity) => {
    const items = localCartAPI.getItems();
    const item = items.find(item => item.id === itemId);
    if (item) {
      if (quantity <= 0) {
        localCartAPI.removeItem(itemId);
      } else {
        item.quantity = quantity;
        localCartAPI.saveItems(items);
      }
    }
    return { success: true };
  },
  
  removeItem: (itemId) => {
    const items = localCartAPI.getItems().filter(item => item.id !== itemId);
    localCartAPI.saveItems(items);
    return { success: true };
  },
  
  clear: () => {
    localStorage.removeItem('guest_cart');
    return { success: true };
  },
  
  getCount: () => {
    const items = localCartAPI.getItems();
    return { total_items: items.reduce((total, item) => total + item.quantity, 0) };
  }
};

export const cartAPI = {
  // Récupère tous les articles du panier
  getItems: () => {
    if (isAuthenticated()) {
      return apiRequest('/api/cart');
    }
    return Promise.resolve(localCartAPI.getItems());
  },
  
  // Ajoute un produit au panier (ou met à jour la quantité)
  addItem: (productId, quantity = 1, variant = null) => {
    if (isAuthenticated()) {
      return apiRequest('/api/cart/add', {
        method: 'POST',
        body: JSON.stringify({ product_id: productId, quantity, variant_id: variant?.id ?? null })
      });
    }
    return localCartAPI.addItem(productId, quantity, variant);
  },
  
  // Met à jour la quantité d'un article du panier
  updateItem: (itemId, quantity) => {
    if (isAuthenticated()) {
      return apiRequest(`/api/cart/update/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity })
      });
    }
    return Promise.resolve(localCartAPI.updateItem(itemId, quantity));
  },
  
  // Supprime un article du panier
  removeItem: (itemId) => {
    if (isAuthenticated()) {
      return apiRequest(`/api/cart/remove/${itemId}`, {
        method: 'DELETE'
      });
    }
    return Promise.resolve(localCartAPI.removeItem(itemId));
  },
  
  // Vide complètement le panier
  clear: () => {
    if (isAuthenticated()) {
      return apiRequest('/api/cart/clear', {
        method: 'DELETE'
      });
    }
    return Promise.resolve(localCartAPI.clear());
  },
  
  // Récupère le nombre d'articles dans le panier (pour badge)
  getCount: () => {
    if (isAuthenticated()) {
      return apiRequest('/api/cart/count');
    }
    return Promise.resolve(localCartAPI.getCount());
  },
  
  // Synchronise le panier local avec le backend après connexion
  syncWithBackend: async () => {
    if (!isAuthenticated()) return;
    
    const localItems = localCartAPI.getItems();
    if (localItems.length === 0) return;
    
    try {
      // Ajouter chaque article du panier local au backend
      for (const item of localItems) {
        await apiRequest('/api/cart/add', {
          method: 'POST',
          body: JSON.stringify({ 
            product_id: item.product_id, 
            quantity: item.quantity,
            variant_id: item.variant_id ?? null
          })
        });
      }
      
      // Vider le panier local après sync
      localCartAPI.clear();
    } catch (error) {
      console.error('Erreur lors de la synchronisation du panier:', error);
    }
  }
};

// =====================================================
// 📦 SERVICES COMMANDES
// =====================================================
export const ordersAPI = {
  // Récupère toutes les commandes de l'utilisateur
  getAll: () => apiRequest('/api/orders'),
  
  // Récupère une commande par son ID
  getById: (id) => apiRequest(`/api/orders/${id}`),

  // Récupère une commande par sa référence
  getByReference: (reference) => apiRequest(`/api/orders/${reference}`),
  
  // Crée une nouvelle commande à partir du panier
  create: (orderData) => apiRequest('/api/orders', {
    method: 'POST',
    body: JSON.stringify(orderData)
  }),

  // Checkout Shipping + commande multi-adresses
  checkout: (payload) => apiRequest('/api/orders/checkout', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),

  // Marquer la commande payée + générer labels
  markPaid: (reference) => apiRequest(`/api/orders/${reference}/mark-paid`, {
    method: 'POST'
  }),

  // Télécharger la facture (PDF)
  downloadInvoice: async (id) => {
    const response = await fetch(`${API_BASE_URL}/api/orders/${id}/invoice`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || 'Erreur lors du téléchargement de la facture');
    }
    return response.blob();
  },
  
  // Met à jour le statut d'une commande (admin uniquement)
  updateStatus: (id, status) => apiRequest(`/api/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  })
};

// =====================================================
// 🚚 SERVICES LIVRAISON (Shippo)
// =====================================================
export const shippingAPI = {
  // Calculer les rates Shippo
  getRates: (payload, strategy = 'split_5kg') => {
    const query = strategy ? `?strategy=${encodeURIComponent(strategy)}` : '';
    return apiRequest(`/api/shipping/rates${query}`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  // Rafraichir le tracking
  refreshTracking: (reference) => apiRequest(`/api/shipping/track/refresh?reference=${encodeURIComponent(reference)}`, {
    method: 'POST'
  })
};

// =====================================================
// ⭐ SERVICES AVIS CLIENTS
// =====================================================
export const reviewsAPI = {
  // Récupère tous les avis pour un produit
  getByProduct: (productId) => apiRequest(`/api/reviews/product/${productId}`),
  
  // Récupère tous les avis de l'utilisateur connecté
  getUserReviews: () => apiRequest('/api/reviews/user'),
  
  // Crée un nouvel avis sur un produit
  create: (reviewData) => apiRequest('/api/reviews', {
    method: 'POST',
    body: JSON.stringify(reviewData)
  }),
  
  // Met à jour un avis existant
  update: (id, reviewData) => apiRequest(`/api/reviews/${id}`, {
    method: 'PUT',
    body: JSON.stringify(reviewData)
  }),
  
  // Supprime un avis
  delete: (id) => apiRequest(`/api/reviews/${id}`, {
    method: 'DELETE'
  })
};

// =====================================================
// �️ SERVICES D'ADMINISTRATION
// =====================================================
export const adminAPI = {
  // Récupérer toutes les catégories
  getCategories: () => adminRequest('/api/admin/categories'),
  
  // Récupérer une catégorie par ID
  getCategory: (id) => adminRequest(`/api/admin/categories/${id}`),
  
  // Créer une nouvelle catégorie
  createCategory: (category) => adminRequest('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(category)
  }),
  
  // Modifier une catégorie existante
  updateCategory: (id, category) => adminRequest(`/api/admin/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(category)
  }),
  
  // Supprimer une catégorie
  deleteCategory: (id) => adminRequest(`/api/admin/categories/${id}`, {
    method: 'DELETE'
  })
};

// =====================================================
// �🔧 FONCTIONS UTILITAIRES
// =====================================================

/**
 * Récupère les informations de l'utilisateur connecté depuis le localStorage
 * @returns {Object|null} Données utilisateur ou null si non connecté
 */
export const getCurrentUser = () => {
  if (!getValidToken()) {
    return null;
  }
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

/**
 * Vérifie si un utilisateur est connecté
 * @returns {boolean} true si connecté, false sinon
 */
export const isAuthenticated = () => {
  return !!getValidToken();
};

/**
 * Vérifie si l'utilisateur connecté a les droits d'administration
 * @returns {boolean} true si admin, false sinon
 */
export const isAdmin = () => {
  const user = getCurrentUser();
  return user && user.roles && user.roles.includes('ROLE_ADMIN');
};

// =====================================================
// ❤️ FAVORIS (LOCAL)
// =====================================================
const getFavoritesKey = () => {
  const user = getCurrentUser();
  return user?.id ? `favorites_${user.id}` : 'favorites_guest';
};

const readFavorites = () => {
  const key = getFavoritesKey();
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeFavorites = (items) => {
  const key = getFavoritesKey();
  localStorage.setItem(key, JSON.stringify(items));
  window.dispatchEvent(new Event('favoritesUpdated'));
};

export const favoritesAPI = {
  list: () => readFavorites(),
  isFavorite: (productId) => {
    const items = readFavorites();
    return items.some((item) => item.id === productId);
  },
  toggle: (product) => {
    const items = readFavorites();
    const exists = items.some((item) => item.id === product.id);
    const next = exists
      ? items.filter((item) => item.id !== product.id)
      : [...items, product];
    writeFavorites(next);
    return next;
  },
  remove: (productId) => {
    const items = readFavorites();
    const next = items.filter((item) => item.id !== productId);
    writeFavorites(next);
    return next;
  },
  clear: () => {
    writeFavorites([]);
  }
};

/**
 * Export de la fonction apiRequest pour usage avancé
 */
export { apiRequest };
