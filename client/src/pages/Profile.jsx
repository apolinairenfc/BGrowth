import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { authAPI, ordersAPI, isAuthenticated, getCurrentUser, profileAPI, favoritesAPI } from "../services/api";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("account");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    current_password: ""
  });
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    
    const currentUser = getCurrentUser();
    setUser(currentUser);
    fetchUserData();
  }, [navigate]);

  const fetchUserData = async () => {
    try {
      setLoading(true);

      if (isAuthenticated()) {
        try {
          const me = await profileAPI.getMe();
          setUser(me);
          localStorage.setItem('user', JSON.stringify(me));
        } catch {
          // Ignore profile refresh errors here
        }
      }

      const ordersData = await ordersAPI.getAll();
      const allOrders = Array.isArray(ordersData) ? ordersData : ordersData.orders || [];
      setOrders(allOrders);
      setFavorites(favoritesAPI.list());
    } catch (err) {
      setError("Erreur lors du chargement des données");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    navigate('/');
  };

  const refreshFavorites = () => {
    setFavorites(favoritesAPI.list());
  };

  useEffect(() => {
    const onFavoritesUpdated = () => refreshFavorites();
    window.addEventListener('favoritesUpdated', onFavoritesUpdated);
    window.addEventListener('storage', onFavoritesUpdated);
    return () => {
      window.removeEventListener('favoritesUpdated', onFavoritesUpdated);
      window.removeEventListener('storage', onFavoritesUpdated);
    };
  }, []);

  const handleEditStart = () => {
    setFormData({
      firstname: user?.firstname || "",
      lastname: user?.lastname || "",
      email: user?.email || "",
      current_password: ""
    });
    setSuccessMessage("");
    setError(null);
    setEditing(true);
  };

  const handleEditCancel = () => {
    setEditing(false);
    setFormData({
      firstname: "",
      lastname: "",
      email: "",
      current_password: ""
    });
  };

  const handleFormChange = (field) => (event) => {
    setFormData((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleProfileSave = async () => {
    setError(null);
    setSuccessMessage("");

    if (!formData.firstname.trim() || !formData.lastname.trim() || !formData.email.trim()) {
      setError("Prénom, nom et email sont obligatoires.");
      return;
    }
    if (!formData.current_password.trim()) {
      setError("Mot de passe actuel requis pour confirmer.");
      return;
    }

    try {
      setSaving(true);
      const response = await profileAPI.updateMe({
        firstname: formData.firstname.trim(),
        lastname: formData.lastname.trim(),
        email: formData.email.trim(),
        current_password: formData.current_password
      });
      if (response.user) {
        setUser(response.user);
        localStorage.setItem('user', JSON.stringify(response.user));
      }
      setEditing(false);
      setSuccessMessage("Informations mises à jour.");
    } catch (err) {
      setError(err.message || "Erreur lors de la mise à jour.");
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-blue-100 text-blue-800',
      shipped: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status) => {
    const texts = {
      pending: 'En attente',
      paid: 'Payée',
      shipped: 'Expédiée',
      cancelled: 'Annulée'
    };
    return texts[status] || status;
  };

  if (loading) {
    return (
      <div className="relative min-h-screen overflow-hidden">
        <video autoPlay loop muted className="absolute w-full h-full object-cover z-0">
          <source src="/81251897-9885-4808-a853-0772e1b36ef9.mp4.mp4" type="video/mp4" />
        </video>
        <div className="absolute top-0 left-0 w-full h-full bg-black/50 z-10" />
        <div className="relative z-20 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
            <p className="mt-4 text-white">Chargement du profil...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <video autoPlay loop muted className="absolute w-full h-full object-cover z-0">
        <source src="/81251897-9885-4808-a853-0772e1b36ef9.mp4.mp4" type="video/mp4" />
      </video>
      <div className="absolute top-0 left-0 w-full h-full bg-black/50 z-10" />

      <div className="relative z-20 py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-md p-6 md:p-8">
            <div className="flex flex-col gap-2" />

            <div className="mt-6 border-b border-gray-200">
              <div className="flex items-center gap-6 text-sm md:text-base">
                {[
                  { key: "account", label: "Mon compte" },
                  { key: "orders", label: "Mes achats" },
                  { key: "wishlist", label: "Wishlist" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`pb-3 font-semibold transition ${
                      activeTab === tab.key
                        ? "text-gray-900 border-b-2 border-gray-900"
                        : "text-gray-500"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="mt-6 text-sm text-red-600">
                {error}
              </div>
            )}
            {successMessage && (
              <div className="mt-6 text-sm text-green-600">
                {successMessage}
              </div>
            )}

            {activeTab === "account" && (
              <div className="mt-6 text-sm text-gray-700 space-y-4">
                {!editing && (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-wide text-gray-400">Prénom</span>
                      <button
                        type="button"
                        onClick={handleEditStart}
                        className="text-xs font-semibold text-gray-900 hover:text-gray-700"
                      >
                        Modifier
                      </button>
                    </div>
                    <span className="font-semibold text-gray-900">{user?.firstname}</span>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs uppercase tracking-wide text-gray-400">Nom de famille</span>
                      <span className="font-semibold text-gray-900">{user?.lastname}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs uppercase tracking-wide text-gray-400">Email</span>
                      <span className="font-semibold text-gray-900">{user?.email}</span>
                    </div>
                  </div>
                )}

                {editing && (
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <label className="text-xs uppercase tracking-wide text-gray-400">Prénom</label>
                      <input
                        type="text"
                        value={formData.firstname}
                        onChange={handleFormChange("firstname")}
                        className="rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/20"
                      />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-xs uppercase tracking-wide text-gray-400">Nom de famille</label>
                      <input
                        type="text"
                        value={formData.lastname}
                        onChange={handleFormChange("lastname")}
                        className="rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/20"
                      />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-xs uppercase tracking-wide text-gray-400">Email</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={handleFormChange("email")}
                        className="rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/20"
                      />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-xs uppercase tracking-wide text-gray-400">Mot de passe actuel</label>
                      <input
                        type="password"
                        value={formData.current_password}
                        onChange={handleFormChange("current_password")}
                        className="rounded-xl border border-gray-200 px-4 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/20"
                      />
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={handleProfileSave}
                        disabled={saving}
                        className="w-full rounded-full bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                      >
                        {saving ? "Enregistrement..." : "Enregistrer"}
                      </button>
                      <button
                        type="button"
                        onClick={handleEditCancel}
                        className="w-full rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-900 transition hover:border-gray-300 hover:bg-gray-50"
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleLogout}
                  className="mt-4 w-full rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm transition hover:border-gray-300 hover:bg-gray-50"
                >
                  Se déconnecter
                </button>
              </div>
            )}

            {activeTab === "orders" && (
              <div className="mt-6">
                {orders.length === 0 ? (
                  <div className="text-sm text-gray-500">
                    Aucune commande pour le moment.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-col gap-2 border border-gray-200 rounded-lg px-4 py-3 md:flex-row md:items-center md:justify-between"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            Commande #{order.reference || order.id}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.created_at
                              ? new Date(order.created_at).toLocaleDateString('fr-FR')
                              : 'Date inconnue'}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(order.status)}`}>
                            {getStatusText(order.status)}
                          </span>
                          <span className="font-semibold text-gray-900">
                            {parseFloat(order.total_amount || 0).toFixed(2)}€
                          </span>
                          <button
                            onClick={() => navigate(`/orders/${order.id}`)}
                            className="text-sm font-semibold text-gray-900 hover:text-gray-700"
                          >
                            Détails
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "wishlist" && (
              <div className="mt-6">
                {favorites.length === 0 ? (
                  <p className="text-sm text-gray-500">Aucun favori pour le moment.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {favorites.map((item) => (
                      <div key={item.id} className="bg-white rounded-xl border border-gray-200 p-3">
                        <div className="bg-gray-100 rounded-lg flex items-center justify-center h-24">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="h-full w-full object-contain p-2"
                            />
                          ) : (
                            <span className="text-xs text-gray-400">Image</span>
                          )}
                        </div>
                        <div className="mt-3">
                          <p className="text-sm font-semibold text-gray-900 line-clamp-2">
                            {item.name}
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {Number(item.price || 0).toFixed(2)} €
                          </p>
                        </div>
                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() => navigate(`/product/${item.id}`)}
                            className="flex-1 text-sm font-semibold text-gray-900 border border-gray-200 rounded-full py-1 hover:bg-gray-50"
                          >
                            Voir
                          </button>
                          <button
                            onClick={() => {
                              favoritesAPI.remove(item.id);
                              refreshFavorites();
                            }}
                            className="flex-1 text-sm font-semibold text-red-600 border border-red-100 rounded-full py-1 hover:bg-red-50"
                          >
                            Retirer
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
