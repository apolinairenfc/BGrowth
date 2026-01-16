import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE_URL } from "../../services/api";
import { showConfirm } from "../../utils/confirm";
import { showToast } from "../../utils/toast";

export default function AdminProductList() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      const admin = JSON.parse(localStorage.getItem("admin"));
      const res = await fetch(`${API_BASE_URL}/api/products`, {
        headers: {
          Authorization: `Bearer ${admin?.token}`,
        },
      });
      const data = await res.json();
      if (res.ok) setProducts(data);
      else setError(data.error || "Erreur lors du chargement des produits.");
    };
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    const admin = JSON.parse(localStorage.getItem("admin"));
    const confirmed = await showConfirm("Confirmer la suppression ?", {
      confirmLabel: "Supprimer",
      cancelLabel: "Annuler"
    });
    if (!confirmed) return;
    const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${admin?.token}`,
      },
    });
    if (res.ok) {
      setProducts(products.filter((p) => p.id !== id));
      showToast("Produit supprimé.", "success");
    } else {
      showToast("Erreur lors de la suppression.", "error");
    }
  };

  const handleEdit = (id) => {
    navigate(`/admin/products/edit/${id}`);
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Liste des produits</h1>
        <Link 
          to="/admin/categories"
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
        >
          📂 Gérer les Catégories
        </Link>
      </div>
      {error && <div className="mb-4 text-red-600 font-semibold">{error}</div>}
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2">Nom</th>
            <th className="p-2">Prix</th>
            <th className="p-2">Stock</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="border-b">
              <td className="p-2">{product.name}</td>
              <td className="p-2">{product.price} €</td>
              <td className="p-2">{product.stock_quantity}</td>
              <td className="p-2 flex gap-2">
                <button className="bg-yellow-500 text-white px-2 py-1 rounded" onClick={() => handleEdit(product.id)}>Modifier</button>
                <button className="bg-red-600 text-white px-2 py-1 rounded" onClick={() => handleDelete(product.id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
