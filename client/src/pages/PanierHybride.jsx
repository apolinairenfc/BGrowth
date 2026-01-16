import React, { useEffect, useState } from "react";
import { cartAPI, isAuthenticated } from "../services/api";
import { useNavigate, Link } from "react-router-dom";
import { showConfirm } from "../utils/confirm";
import { showToast } from "../utils/toast";

export default function PanierHybride() {
  const FREE_SHIPPING_THRESHOLD = 50;
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCartItems();
  }, []);

  const fetchCartItems = async () => {
    try {
      setLoading(true);
      const data = await cartAPI.getItems();
      setCartItems(data || []);
    } catch (err) {
      console.error("Error fetching cart:", err);
      setError("Erreur lors du chargement du panier");
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    
    try {
      await cartAPI.updateItem(itemId, newQuantity);
      fetchCartItems();
    } catch (err) {
      setError("Erreur lors de la mise à jour");
      console.error(err);
    }
  };

  const removeItem = async (itemId) => {
    try {
      await cartAPI.removeItem(itemId);
      fetchCartItems();
    } catch (err) {
      setError("Erreur lors de la suppression");
      console.error(err);
    }
  };

  const clearCart = async () => {
    const confirmed = await showConfirm("Vider votre panier ?", {
      confirmLabel: "Vider",
      cancelLabel: "Annuler"
    });
    if (!confirmed) return;
    try {
      await cartAPI.clear();
      fetchCartItems();
      showToast("Panier vidé.", "success");
    } catch (err) {
      setError("Erreur lors du vidage du panier");
      showToast("Erreur lors du vidage du panier.", "error");
      console.error(err);
    }
  };

  const handleCheckout = async () => {
    // Si pas connecté, rediriger vers la page de connexion
    if (!isAuthenticated()) {
      navigate('/login', { state: { from: '/shipping' } });
      return;
    }
    
    if (cartItems.length === 0) return;

    navigate("/shipping");
  };

  const total = cartItems.reduce((sum, item) => sum + parseFloat(item.price || item.product?.price || 0) * item.quantity, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - total);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 py-10 px-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du panier...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          🛒 Mon Panier
        </h1>

        {error && (
          <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Votre panier est vide
            </h2>
            <p className="text-gray-600 mb-6">
              Découvrez nos produits et ajoutez-les à votre panier
            </p>
            <Link
              to="/products"
              className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
            >
              Voir nos produits
            </Link>
          </div>
        ) : (
          <>
            {/* Liste des articles */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <div className="space-y-6">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 py-4 border-b border-gray-200 last:border-b-0">
                    <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                      {(item.product?.image_url || item.image_url) ? (
                        <img
                          src={item.product?.image_url || item.image_url}
                          alt={item.product?.name || item.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <span className="text-gray-500 text-xs">Pas d'image</span>
                      )}
                    </div>

                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800">
                        {item.product?.name || item.name}
                      </h3>
                      {item.variant_label && (
                        <p className="text-sm text-gray-500">{item.variant_label}</p>
                      )}
                      <p className="text-indigo-600 font-bold">
                        {parseFloat(item.price || item.product?.price || 0).toFixed(2)} €
                      </p>
                    </div>

                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-800">
                        {(parseFloat(item.price || item.product?.price || 0) * item.quantity).toFixed(2)} €
                      </p>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-red-600 hover:text-red-800 text-sm mt-1"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6 mt-6 border-t border-gray-200 flex justify-between items-center">
                <button
                  onClick={clearCart}
                  className="text-red-600 hover:text-red-800 font-medium"
                >
                  Vider le panier
                </button>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-800">
                    Total: {total.toFixed(2)} €
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {remainingForFreeShipping === 0
                      ? `Livraison offerte à partir de ${FREE_SHIPPING_THRESHOLD} €`
                      : `Plus que ${remainingForFreeShipping.toFixed(2)} € pour bénéficier de la livraison offerte`}
                  </p>
                </div>
              </div>
            </div>

            {/* Checkout */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <button
                onClick={handleCheckout}
                disabled={cartItems.length === 0}
                className="w-full bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700 transition disabled:bg-gray-400 font-medium"
              >
                {isAuthenticated() ? "Commander" : "Se connecter pour commander"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
