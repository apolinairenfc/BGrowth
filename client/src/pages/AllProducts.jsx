import React, { useEffect, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { productsAPI, cartAPI, isAuthenticated } from "../services/api";
import { showToast } from "../utils/toast";
import ProductSidebar from "../components/ProductSidebar";

export default function AllProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sidebarCategories, setSidebarCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Filtres et tri
  const [filters, setFilters] = useState({
    name: searchParams.get('name') || '',
    category: searchParams.get('category') || '',
    subcategory: searchParams.get('subcategory') || '',
    sort: searchParams.get('sort') || 'created_at_desc'
  });
  
  const [pagination, setPagination] = useState({
    currentPage: parseInt(searchParams.get('page')) || 1,
    totalPages: 1,
    totalItems: 0
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
    fetchSidebarCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [filters, pagination.currentPage]);

  const fetchCategories = async () => {
    try {
      const data = await productsAPI.getCategories();
      setCategories(data || []);
    } catch (err) {
      console.error("Erreur lors du chargement des catégories:", err);
    }
  };

  const fetchSidebarCategories = async () => {
    try {
      const data = await productsAPI.getCategoriesForSidebar();
      setSidebarCategories(data || []);
    } catch (err) {
      console.error("Erreur lors du chargement des catégories sidebar:", err);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.currentPage,
        limit: 20,
        ...filters
      };
      
      // Nettoyer les paramètres vides
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });

      const data = await productsAPI.getAll(params);
      setProducts(data.products || []);
      setPagination(prev => ({
        ...prev,
        totalPages: data.pagination?.total_pages || 1,
        totalItems: data.pagination?.total || 0
      }));
      
      // Mettre à jour l'URL
      const newSearchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value) newSearchParams.set(key, value);
      });
      setSearchParams(newSearchParams);
      
    } catch (err) {
      setError("Erreur lors du chargement des produits");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handleCategoryChange = (categoryId) => {
    setFilters(prev => ({
      ...prev,
      category: categoryId,
      subcategory: '' // Reset subcategory when category changes
    }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handleSubcategoryChange = (subcategoryId) => {
    setFilters(prev => ({
      ...prev,
      subcategory: subcategoryId
    }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, currentPage: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = async (product) => {
    try {
      if (product.has_variants) {
        const label = product.variant_type === 'size' ? 'une taille' : 'un goût';
        showToast(`Choisissez ${label} avant d'ajouter au panier.`, "info");
        navigate(`/products/${product.id}`);
        return;
      }
      await cartAPI.addItem(product.id, 1);
      
      if (!isAuthenticated()) {
        showToast("Produit ajouté au panier. Connectez-vous pour finaliser.", "info");
      } else {
        showToast("Produit ajouté au panier.", "success");
      }
      
      // Déclencher l'événement pour mettre à jour le compteur
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
      showToast("Erreur lors de l'ajout au panier.", "error");
      console.error(err);
    }
  };

  const sortOptions = [
    { value: 'created_at_desc', label: 'Plus récents' },
    { value: 'name_asc', label: 'Nom A-Z' },
    { value: 'name_desc', label: 'Nom Z-A' },
    { value: 'price_asc', label: 'Prix croissant' },
    { value: 'price_desc', label: 'Prix décroissant' },
    { value: 'popular', label: 'Populaires' }
  ];


  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center gap-3 mb-8">
          <h1 className="text-3xl font-bold text-center text-gray-800">
            Tous les produits
          </h1>
          <img 
            src="/logo.png" 
            alt="BGrowth" 
            className="h-10 w-auto" 
          />
        </div>

        <div className="flex flex-col gap-6">
          {/* Arborescence mobile */}
          <div className="w-full md:hidden">
            <ProductSidebar
              categories={sidebarCategories}
              selectedCategory={filters.category}
              selectedSubcategory={filters.subcategory}
              onCategoryChange={handleCategoryChange}
              onSubcategoryChange={handleSubcategoryChange}
            />
          </div>

          <div className="flex gap-8">
            {/* Arborescence desktop */}
            <div className="hidden md:block w-80 flex-shrink-0">
              <ProductSidebar
                categories={sidebarCategories}
                selectedCategory={filters.category}
                selectedSubcategory={filters.subcategory}
                onCategoryChange={handleCategoryChange}
                onSubcategoryChange={handleSubcategoryChange}
              />
            </div>

            <div className="flex-1 flex flex-col gap-6">
              {/* Filtres et recherche */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="grid grid-cols-1 gap-4">
                  {/* Recherche par nom */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rechercher un produit
                    </label>
                    <input
                      type="text"
                      value={filters.name}
                      onChange={(e) => handleFilterChange('name', e.target.value)}
                      placeholder="Whey, créatine, shaker..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>

                {/* Catégorie principale retirée (arborescence complète disponible) */}
                </div>

                <div className="mt-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                  {/* Tri */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Trier par
                    </label>
                      <select
                        value={filters.sort}
                        onChange={(e) => handleFilterChange('sort', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        {sortOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                  <p className="text-sm text-gray-600 mt-6">
                    {pagination.totalItems} produit{pagination.totalItems > 1 ? 's' : ''} trouvé{pagination.totalItems > 1 ? 's' : ''}
                  </p>
                </div>
                  
                  <button
                    onClick={() => {
                      setFilters({ name: '', category: '', subcategory: '', sort: 'created_at_desc' });
                      setPagination({ currentPage: 1, totalPages: 1, totalItems: 0 });
                    }}
                    className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mt-6"
                  >
                    Réinitialiser les filtres
                  </button>
                </div>
              </div>

              {loading && (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
              )}

              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}

              {!loading && products.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">Aucun produit trouvé avec ces critères.</p>
                </div>
              )}

              {/* Grille des produits */}
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {products.map((product) => (
                  <div key={product.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden">
                    <Link to={`/product/${product.id}`}>
                      <div className="relative">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-full h-40 sm:h-48 object-contain bg-gray-100 p-2"
                          />
                        ) : (
                          <div className="w-full h-40 sm:h-48 bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-500">Pas d'image</span>
                          </div>
                        )}
                        
                    {product.is_on_sale && (
                          <span className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded-full">
                            Promo
                          </span>
                        )}
                      </div>
                    </Link>

                    <div className="p-4">
                      <Link to={`/product/${product.id}`}>
                        <h2 className="font-semibold text-gray-800 hover:text-indigo-600 transition-colors mb-2">
                          {product.name}
                        </h2>
                      </Link>
                      
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                        {product.description}
                      </p>
                      
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-lg font-bold text-indigo-600">
                      {parseFloat(product.price).toFixed(2)} €
                    </span>
                  </div>

                      <button
                        onClick={() => addToCart(product)}
                        disabled={product.stock_quantity === 0}
                        className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        {product.stock_quantity === 0 ? 'Indisponible' : 'Ajouter au panier'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    Précédent
                  </button>
                  
                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`px-3 py-2 border rounded-lg ${
                        page === pagination.currentPage
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    Suivant
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
