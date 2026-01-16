import React, { useEffect, useState } from "react";
import { ordersAPI, isAuthenticated } from "../services/api";
import { useNavigate, useParams, useLocation } from "react-router-dom";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    fetchOrders();
  }, [navigate]);

    const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await ordersAPI.getAll();
      
      // L'API retourne directement un tableau, pas un objet avec une propriété 'orders'
      const processedOrders = Array.isArray(data) ? data : data.orders || [];
      setOrders(processedOrders);
    } catch (err) {
      console.error("❌ Error in fetchOrders:", err);
      setError("Erreur lors du chargement des commandes: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const cancelOrder = async (orderId) => {
    try {
      await ordersAPI.updateStatus(orderId, 'cancelled');
      fetchOrders(); // Refresh orders
    } catch (err) {
      setError("Erreur lors de l'annulation");
      console.error(err);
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

  const formatAddressText = (raw) => {
    if (!raw) {
      return "Adresse indisponible";
    }

    let address = raw;
    if (typeof raw === "string") {
      const trimmed = raw.trim();
      if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
        try {
          address = JSON.parse(trimmed);
        } catch {
          return raw;
        }
      } else {
        return raw;
      }
    }

    if (Array.isArray(address)) {
      return raw;
    }

    const street = address.street1
      ? address.street2
        ? `${address.street1}, ${address.street2}`
        : address.street1
      : null;
    const cityLine = [address.zip, address.city].filter(Boolean).join(" ");
    return [street, cityLine].filter(Boolean).join(" · ") || "Adresse indisponible";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 py-10 px-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des commandes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Mes commandes</h1>
            <button
              onClick={() => navigate('/products')}
              className="bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 transition"
            >
              Continuer mes achats
            </button>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          {orders.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg mb-4">Aucune commande trouvée.</p>
              <button
                onClick={() => navigate('/products')}
                className="bg-indigo-600 text-white px-6 py-2 rounded-xl hover:bg-indigo-700 transition"
              >
                Découvrir nos produits
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => {
                try {
                  return (
                    <div key={order.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800">
                            Commande #{order.id}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {order.created_at ? new Date(order.created_at).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : 'Date inconnue'}
                          </p>
                        </div>
                    
                    <div className="flex items-center space-x-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                      
                      {order.status === 'pending' && (
                        <button
                          onClick={() => cancelOrder(order.id)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Annuler
                        </button>
                      )}
                    </div>
                  </div>

                  {order.items && order.items.length > 0 && (
                    <div className="space-y-3 mb-4">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                          <div className="flex items-center space-x-3">
                            <div>
                              <p className="font-medium text-gray-800">
                                {item.product_name || 'Produit'}
                              </p>
                              {item.variant_label && (
                                <p className="text-sm text-gray-500">{item.variant_label}</p>
                              )}
                              <p className="text-sm text-gray-600">
                                Quantité: {item.quantity} × {item.price_unit}€
                              </p>
                            </div>
                          </div>
                          <p className="font-semibold text-indigo-600">
                            {item.total_price?.toFixed(2)}€
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                    <div>
                      <p className="text-sm text-gray-600">Adresse de livraison:</p>
                      <p className="text-gray-800">
                        {Array.isArray(order.shipments) && order.shipments.length > 0
                          ? order.shipments.length === 1
                            ? formatAddressText(order.shipments[0].address_snapshot)
                            : `${order.shipments.length} adresses`
                          : formatAddressText(order.shipping_address)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Total</p>
                      <p className="text-xl font-bold text-indigo-600">
                        {parseFloat(order.total_amount || 0).toFixed(2)}€
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => navigate(`/orders/${order.id}`)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                    >
                      Voir les détails →
                    </button>
                  </div>
                </div>
                  );
                } catch (renderError) {
                  console.error("❌ Error rendering order:", order.id, renderError);
                  return (
                    <div key={order.id} className="border border-red-200 rounded-lg p-6 bg-red-50">
                      <p className="text-red-600">Erreur lors de l'affichage de la commande #{order.id}</p>
                    </div>
                  );
                }
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
