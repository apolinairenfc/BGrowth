import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { showToast } from '../../utils/toast';

export default function AdminCategoryEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;
  
  const [category, setCategory] = useState({
    name: '',
    description: '',
    is_active: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEditMode) {
      fetchCategory();
    }
  }, [id, isEditMode]);

  const fetchCategory = async () => {
    try {
      setLoading(true);
      const data = await adminAPI.getCategory(id);
      setCategory({
        name: data.name || '',
        description: data.description || '',
        is_active: data.is_active !== undefined ? data.is_active : true
      });
    } catch (err) {
      setError("Erreur lors du chargement de la catégorie.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCategory(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!category.name.trim()) {
      setError("Le nom de la catégorie est obligatoire.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      if (isEditMode) {
        await adminAPI.updateCategory(id, category);
        showToast("Catégorie modifiée.", "success");
      } else {
        await adminAPI.createCategory(category);
        showToast("Catégorie créée.", "success");
      }
      
      navigate('/admin/categories');
    } catch (err) {
      setError("Erreur lors de la sauvegarde de la catégorie.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode && !category.name) {
    return (
      <div className="min-h-screen bg-gray-100 py-10 px-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement de la catégorie...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-md p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            {isEditMode ? 'Modifier la Catégorie' : 'Nouvelle Catégorie'}
          </h1>
          <Link
            to="/admin/categories"
            className="bg-gray-600 text-white px-6 py-2 rounded-xl hover:bg-gray-700 transition"
          >
            ← Retour Liste
          </Link>
        </div>

        {error && (
          <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom de la catégorie *
            </label>
            <input
              type="text"
              name="name"
              value={category.name}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Ex: Compléments alimentaires"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={category.description}
              onChange={handleChange}
              rows="4"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Description de la catégorie..."
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="is_active"
              checked={category.is_active}
              onChange={handleChange}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label className="ml-2 block text-sm text-gray-700">
              Catégorie active (visible sur le site)
            </label>
          </div>

          <div className="flex space-x-4 pt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700 transition disabled:bg-gray-400 font-medium"
            >
              {loading ? 'Sauvegarde...' : (isEditMode ? 'Modifier' : 'Créer')}
            </button>
            <Link
              to="/admin/categories"
              className="flex-1 bg-gray-600 text-white py-3 rounded-xl hover:bg-gray-700 transition font-medium text-center"
            >
              Annuler
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
