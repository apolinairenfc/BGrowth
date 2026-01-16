import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { showConfirm } from '../../utils/confirm';
import { showToast } from '../../utils/toast';

export default function AdminCategoryList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      // Utiliser l'endpoint admin des catégories qui existe déjà
      const data = await adminAPI.getCategories();
      setCategories(data || []);
    } catch (err) {
      setError("Erreur lors du chargement des catégories.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await showConfirm("Supprimer cette catégorie ?", {
      confirmLabel: "Supprimer",
      cancelLabel: "Annuler"
    });
    if (!confirmed) return;
    
    try {
      await adminAPI.deleteCategory(id);
      fetchCategories(); // Refresh la liste
    } catch (err) {
      showToast("Suppression impossible. Vérifiez qu'aucun produit n'utilise cette catégorie.", "error");
      console.error(err);
    }
  };

  const handleEdit = (id) => {
    navigate(`/admin/categories/edit/${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 py-10 px-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des catégories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-md p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Gestion des Catégories</h1>
          <div className="flex space-x-4">
            <Link
              to="/admin/categories/new"
              className="bg-indigo-600 text-white px-6 py-2 rounded-xl hover:bg-indigo-700 transition"
            >
              ➕ Nouvelle Catégorie
            </Link>
            <Link
              to="/admin/products"
              className="bg-gray-600 text-white px-6 py-2 rounded-xl hover:bg-gray-700 transition"
            >
              ← Retour Produits
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {categories.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Aucune catégorie trouvée.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300 rounded-lg">
              <thead className="bg-gray-50">
                <tr>
                  <th className="border border-gray-300 p-4 text-left font-semibold">ID</th>
                  <th className="border border-gray-300 p-4 text-left font-semibold">Nom</th>
                  <th className="border border-gray-300 p-4 text-left font-semibold">Description</th>
                  <th className="border border-gray-300 p-4 text-left font-semibold">Produits</th>
                  <th className="border border-gray-300 p-4 text-left font-semibold">Statut</th>
                  <th className="border border-gray-300 p-4 text-center font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id} className="hover:bg-gray-50 transition-colors">
                    <td className="border border-gray-300 p-4 font-mono text-sm">#{category.id}</td>
                    <td className="border border-gray-300 p-4 font-semibold">
                      {category.name}
                    </td>
                    <td className="border border-gray-300 p-4 text-gray-600 max-w-xs">
                      <div className="truncate" title={category.description}>
                        {category.description || 'Aucune description'}
                      </div>
                    </td>
                    <td className="border border-gray-300 p-4 text-center">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm">
                        {category.products_count || 0} produit{(category.products_count || 0) !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td className="border border-gray-300 p-4">
                      <span className={`px-2 py-1 rounded-full text-sm ${
                        category.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {category.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="border border-gray-300 p-4">
                      <div className="flex justify-center space-x-2">
                        <button
                          className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 transition text-sm"
                          onClick={() => handleEdit(category.id)}
                        >
                          ✏️ Modifier
                        </button>
                        <button
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition text-sm"
                          onClick={() => handleDelete(category.id)}
                        >
                          🗑️ Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
