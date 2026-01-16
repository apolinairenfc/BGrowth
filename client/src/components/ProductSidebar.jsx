/**
 * =====================================================
 * COMPOSANT SIDEBAR DE NAVIGATION PRODUITS
 * =====================================================
 * Sidebar gauche pour filtrer les produits par catégories/sous-catégories
 * Affiche l'arborescence complète avec compteurs de produits
 * Gère l'expansion/contraction des catégories
 * =====================================================
 */

import React, { useMemo, useState } from 'react';

const ProductSidebar = ({ categories, selectedCategory, selectedSubcategory, onCategoryChange, onSubcategoryChange }) => {
  // État pour gérer quelles catégories sont développées/repliées
  const [expandedCategories, setExpandedCategories] = useState({});
  const [mobileOpen, setMobileOpen] = useState(false);

  /**
   * Bascule l'état d'expansion d'une catégorie (ouverte/fermée)
   * @param {number} categoryId - ID de la catégorie à basculer
   */
  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  /**
   * Gère le clic sur une catégorie principale
   * Remet à zéro la sous-catégorie sélectionnée
   * @param {number} categoryId - ID de la catégorie sélectionnée
   */
  const handleCategoryClick = (categoryId) => {
    onCategoryChange(categoryId);
    onSubcategoryChange(''); // Reset subcategory when category changes
  };

  /**
   * Gère le clic sur une sous-catégorie
   * Met à jour à la fois catégorie et sous-catégorie
   * @param {number} categoryId - ID de la catégorie parente
   * @param {number} subcategoryId - ID de la sous-catégorie sélectionnée
   */
  const handleSubcategoryClick = (categoryId, subcategoryId) => {
    onCategoryChange(categoryId);
    onSubcategoryChange(subcategoryId);
  };

  /**
   * Remet à zéro tous les filtres de catégorie
   */
  const clearFilters = () => {
    onCategoryChange('');
    onSubcategoryChange('');
  };

  const categoryChips = useMemo(() => {
    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      subcategories: category.subcategories || [],
    }));
  }, [categories]);

  const renderCategoryList = () => (
    <div className="space-y-2">
      {categoryChips.map((category) => (
        <div key={category.id} className="border-b border-gray-100 last:border-b-0 pb-2">
          <div className="flex items-center justify-between">
            <button
              onClick={() => handleCategoryClick(category.id)}
              className={`flex-1 text-left p-2 rounded-md transition-colors ${
                selectedCategory === category.id && !selectedSubcategory
                  ? 'bg-indigo-100 text-indigo-800 font-medium'
                  : 'hover:bg-gray-50 text-gray-700'
              }`}
            >
              <span className="font-medium">{category.name}</span>
            </button>
            {category.subcategories.length > 0 && (
              <button
                onClick={() => toggleCategory(category.id)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <span className="text-gray-500 text-sm">
                  {expandedCategories[category.id] ? '▼' : '▶'}
                </span>
              </button>
            )}
          </div>
          {category.subcategories.length > 0 && expandedCategories[category.id] && (
            <div className="ml-4 mt-2 space-y-1">
              {category.subcategories.map((subcategory) => (
                <button
                  key={subcategory.id}
                  onClick={() => handleSubcategoryClick(category.id, subcategory.id)}
                  className={`w-full text-left p-2 rounded-md text-sm transition-colors ${
                    selectedSubcategory === subcategory.id
                      ? 'bg-indigo-50 text-indigo-700 font-medium'
                      : 'hover:bg-gray-50 text-gray-600'
                  }`}
                >
                  {subcategory.name}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="bg-white rounded-lg shadow-md p-4 md:p-6 h-fit">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm md:text-lg font-semibold text-gray-800">Catégories</h3>
        <div className="flex items-center gap-3">
          {(selectedCategory || selectedSubcategory) && (
            <button
              onClick={clearFilters}
              className="text-xs md:text-sm text-indigo-600 hover:text-indigo-800"
            >
              Tout afficher
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="text-xs font-semibold text-gray-700 md:hidden"
          >
            {mobileOpen ? 'Fermer' : 'Filtres'}
          </button>
        </div>
      </div>

      {/* Desktop list */}
      <div className="mt-4 hidden md:block">
        {renderCategoryList()}
      </div>

      {/* Mobile list */}
      {mobileOpen && (
        <div className="mt-4 space-y-2 md:hidden">
          {renderCategoryList()}
        </div>
      )}
    </div>
  );
};

export default ProductSidebar;
