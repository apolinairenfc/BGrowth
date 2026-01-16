import React, { useEffect, useState } from "react";
import { useLocation, useSearchParams, Link, useNavigate } from "react-router-dom";
import { productsAPI, cartAPI, isAuthenticated } from "../services/api";
import { showToast } from "../utils/toast";
import SearchBar from "../components/SearchBar";
import ProductSidebar from "../components/ProductSidebar";
import Breadcrumb from "../components/Breadcrumb";
import CartCounter from "../components/CartCounter";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function SearchResults() {
  const navigate = useNavigate();
  const query = useQuery().get("q");
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sidebarCategories, setSidebarCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Filtres et tri similaires à AllProducts
  const [filters, setFilters] = useState({
    name: query || searchParams.get('name') || '',
    category: searchParams.get('category') || '',
    subcategory: searchParams.get('subcategory') || '',
    sort: searchParams.get('sort') || 'created_at_desc'
  });
  
  const [pagination, setPagination] = useState({
    currentPage: parseInt(searchParams.get('page')) || 1,
    totalPages: 1,
    totalItems: 0
  });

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
      setError("");
      
      const params = {
        page: pagination.currentPage,
        limit: 20,
        name: filters.name,
        category: filters.category,
        subcategory: filters.subcategory,
        sort: filters.sort
      };
      
      // Nettoyer les paramètres vides
      Object.keys(params).forEach(key => {
        if (!params[key] || params[key] === '') delete params[key];
      });

      const data = await productsAPI.getAll(params);
      setProducts(data.products || []);
      setPagination(prev => ({
        ...prev,
        totalPages: data.pagination?.totalPages || 1,
        totalItems: data.pagination?.totalItems || 0
      }));
      
    } catch (err) {
      setError("Erreur lors du chargement des produits");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchSidebarCategories();
  }, []);

  useEffect(() => {
    if (query && query !== filters.name) {
      setFilters(prev => ({ ...prev, name: query }));
      setPagination(prev => ({ ...prev, currentPage: 1 }));
    }
  }, [query]);

  useEffect(() => {
    if (filters.name || filters.category || filters.subcategory) {
      fetchProducts();
    }
  }, [filters.name, filters.category, filters.subcategory, filters.sort, pagination.currentPage]);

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


  // Générer les breadcrumbs
  const getBreadcrumbItems = () => {
    const items = [
      { label: 'Accueil', href: '/' },
      { label: 'Recherche', href: '/search' }
    ];
    
    if (query) {
      items.push({ label: `"${query}"` });
    }
    
    return items;
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <Breadcrumb items={getBreadcrumbItems()} />
        
        <div className="text-center mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold text-gray-800 flex-1">
              {query ? `Résultats de recherche : "${query}"` : 'Recherche de produits'}
            </h1>
            <CartCounter />
          </div>
          <SearchBar />
        </div>

        {!query && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">
              Utilisez la barre de recherche ci-dessus pour trouver vos produits.
            </p>
          </div>
        )}

        {query && (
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
                      Affiner la recherche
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
                      setFilters({ name: query || '', category: '', subcategory: '', sort: 'created_at_desc' });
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

                {!loading && !error && products.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-gray-600 text-lg">
                      Aucun produit trouvé pour "{query}".
                    </p>
                    <p className="text-gray-500 mt-2">
                      Essayez de modifier votre recherche ou vos filtres.
                    </p>
                  </div>
                )}

                {!loading && !error && products.length > 0 && (
                  <>
                    {/* Grille des produits */}
                    <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                      {products.map((product) => (
                        <div
                          key={product.id}
                          className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden"
                        >
                          {/* Image du produit */}
                          <div className="relative h-40 sm:h-48 bg-gray-200">
                            {product.image_url ? (
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="w-full h-full object-contain bg-gray-100 p-2"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-500">
                                Pas d'image
                              </div>
                            )}
                            
                            {/* Badges */}
                            <div className="absolute top-3 right-3 flex flex-col gap-2">
                          {product.is_on_sale && (
                                <span className="bg-red-600 text-white text-xs px-2 py-1 rounded-full">
                                  Promo
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Informations du produit */}
                          <div className="p-6">
                            <Link
                              to={`/product/${product.id}`}
                              className="block hover:text-indigo-600 transition-colors"
                            >
                              <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
                                {product.name}
                              </h3>
                              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                {product.description}
                              </p>
                            </Link>

                            <div className="flex items-center justify-between mb-4">
                              <p className="text-2xl font-bold text-indigo-600">
                                {Number(product.price).toFixed(2)} €
                              </p>
                              <p className={`text-sm ${
                                product.stock_quantity > 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {product.stock_quantity > 0 
                                  ? `${product.stock_quantity} en stock` 
                                  : 'Rupture de stock'
                                }
                              </p>
                            </div>

                            <div className="flex gap-2">
                              <button
                                onClick={() => addToCart(product)}
                                disabled={product.stock_quantity === 0}
                                className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium"
                              >
                                {product.stock_quantity === 0 ? 'Rupture de stock' : 'Ajouter au panier'}
                              </button>
                              <Link
                                to={`/product/${product.id}`}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm font-medium text-center"
                              >
                                Détails
                              </Link>
                            </div>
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
                          className="px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Précédent
                        </button>
                        
                        {Array.from({ length: pagination.totalPages }, (_, i) => (
                          <button
                            key={i + 1}
                            onClick={() => handlePageChange(i + 1)}
                            className={`px-3 py-2 border rounded-lg transition ${
                              pagination.currentPage === i + 1
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {i + 1}
                          </button>
                        ))}
                        
                        <button
                          onClick={() => handlePageChange(pagination.currentPage + 1)}
                          disabled={pagination.currentPage === pagination.totalPages}
                          className="px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Suivant
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
