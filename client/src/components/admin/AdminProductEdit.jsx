import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../services/api";

export default function AdminProductEdit() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE_URL}/products/${id}`)
      .then((res) => res.json())
      .then((data) => setProduct(data))
      .catch(() => setError("Erreur lors du chargement du produit."));
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct({ ...product, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const admin = JSON.parse(localStorage.getItem("admin"));
    const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${admin?.token}`,
      },
      body: JSON.stringify(product),
    });
    if (res.ok) navigate("/admin/products");
    else setError("Erreur lors de la modification.");
  };

  if (!product) return <div>Chargement...</div>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Modifier le produit</h1>
      {error && <div className="mb-4 text-red-600 font-semibold">{error}</div>}
      <form onSubmit={handleSubmit} className="max-w-lg mx-auto">
        <input className="w-full mb-2 p-2 border rounded" name="name" value={product.name || ""} onChange={handleChange} placeholder="Nom" />
        <input className="w-full mb-2 p-2 border rounded" name="price" value={product.price || ""} onChange={handleChange} placeholder="Prix" />
        <input className="w-full mb-2 p-2 border rounded" name="stock_quantity" value={product.stock_quantity || ""} onChange={handleChange} placeholder="Stock" />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Enregistrer</button>
      </form>
    </div>
  );
}
