import React, { useEffect, useState } from "react";
import { ordersAPI, isAuthenticated } from "../services/api";
import { useNavigate, useParams, useLocation } from "react-router-dom";

export default function OrderDetail() {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (id) {
      fetchOrderDetail();
    }
  }, [id, navigate]);

  const fetchOrderDetail = async () => {
    try {
      setLoading(true);
      const data = await ordersAPI.getById(id);
      setOrder(data);
    } catch (err) {
      setError("Erreur lors du chargement de la commande");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const cancelOrder = async () => {
    try {
      await ordersAPI.updateStatus(id, 'cancelled');
      fetchOrderDetail(); // Refresh order
    } catch (err) {
      setError("Erreur lors de l'annulation");
      console.error(err);
    }
  };

  const handleDownloadInvoice = async () => {
    try {
      const blob = await ordersAPI.downloadInvoice(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `facture-${order.reference || order.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError("Impossible de télécharger la facture.");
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

  const formatAddressLines = (raw) => {
    if (!raw) {
      return ["Adresse indisponible"];
    }

    let address = raw;
    if (typeof raw === "string") {
      const trimmed = raw.trim();
      if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
        try {
          address = JSON.parse(trimmed);
        } catch {
          return [raw];
        }
      } else {
        return [raw];
      }
    }

    if (Array.isArray(address)) {
      return [raw];
    }

    const lines = [];
    if (address.name) lines.push(address.name);
    if (address.street1) {
      lines.push(address.street2 ? `${address.street1}, ${address.street2}` : address.street1);
    }
    if (address.zip || address.city) {
      lines.push([address.zip, address.city].filter(Boolean).join(" "));
    }
    if (address.country) lines.push(address.country);
    if (address.phone) lines.push(address.phone);

    return lines.length ? lines : ["Adresse indisponible"];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 py-10 px-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement de la commande...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-100 py-10 px-4 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-lg mb-4">Commande non trouvée</p>
          <button
            onClick={() => navigate('/orders')}
            className="bg-indigo-600 text-white px-6 py-2 rounded-xl hover:bg-indigo-700 transition"
          >
            Retour aux commandes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-md p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Commande #{order.id}
              </h1>
              <p className="text-gray-600 mt-1">
                Commandée le {new Date(order.created_at).toLocaleDateString('fr-FR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                {getStatusText(order.status)}
              </span>
              
              {order.status === 'pending' && (
                <button
                  onClick={cancelOrder}
                  className="bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700 transition text-sm"
                >
                  Annuler la commande
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          {/* Progression de la commande */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Suivi de commande</h2>
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 ${
                ['pending', 'paid', 'shipped'].includes(order.status) ? 'text-green-600' : 'text-gray-400'
              }`}>
                <div className={`w-4 h-4 rounded-full ${
                  ['pending', 'paid', 'shipped'].includes(order.status) ? 'bg-green-600' : 'bg-gray-400'
                }`}></div>
                <span className="text-sm font-medium">Commandé</span>
              </div>
              
              <div className={`h-px flex-1 ${
                ['paid', 'shipped'].includes(order.status) ? 'bg-green-600' : 'bg-gray-300'
              }`}></div>
              
              <div className={`flex items-center space-x-2 ${
                ['paid', 'shipped'].includes(order.status) ? 'text-green-600' : 'text-gray-400'
              }`}>
                <div className={`w-4 h-4 rounded-full ${
                  ['paid', 'shipped'].includes(order.status) ? 'bg-green-600' : 'bg-gray-400'
                }`}></div>
                <span className="text-sm font-medium">Payé</span>
              </div>
              
              <div className={`h-px flex-1 ${
                order.status === 'shipped' ? 'bg-green-600' : 'bg-gray-300'
              }`}></div>
              
              <div className={`flex items-center space-x-2 ${
                order.status === 'shipped' ? 'text-green-600' : 'text-gray-400'
              }`}>
                <div className={`w-4 h-4 rounded-full ${
                  order.status === 'shipped' ? 'bg-green-600' : 'bg-gray-400'
                }`}></div>
                <span className="text-sm font-medium">Expédié</span>
              </div>
            </div>
          </div>

          {/* Articles commandés */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Articles commandés</h2>
            <div className="space-y-4">
              {order.items && order.items.map((item, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-4">
                    {item.product?.image_url && (
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    )}
                    <div>
                      <h3 className="font-medium text-gray-800">
                        {item.product?.name || 'Produit'}
                      </h3>
                      {item.variant_label && (
                        <p className="text-sm text-gray-500">{item.variant_label}</p>
                      )}
                      <p className="text-sm text-gray-600">
                        Prix unitaire: {item.price_unit}€
                      </p>
                      <p className="text-sm text-gray-600">
                        Quantité: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-indigo-600">
                      {(item.quantity * item.price_unit).toFixed(2)}€
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Informations de livraison */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Livraison</h2>
            <div className="bg-gray-50 p-4 rounded-lg space-y-4">
              {Array.isArray(order.shipments) && order.shipments.length > 0 ? (
                order.shipments.map((shipment, index) => (
                  <div key={shipment.id || index} className="text-sm text-gray-800">
                    <p className="font-semibold mb-1">Colis {index + 1}</p>
                    {formatAddressLines(shipment.address_snapshot).map((line, lineIndex) => (
                      <p key={lineIndex}>{line}</p>
                    ))}
                  </div>
                ))
              ) : (
                <div className="text-sm text-gray-800">
                  {formatAddressLines(order.shipping_address).map((line, lineIndex) => (
                    <p key={lineIndex}>{line}</p>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Récapitulatif */}
          <div className="border-t pt-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold text-gray-800">Total de la commande</span>
              <span className="text-2xl font-bold text-indigo-600">
                {parseFloat(order.total_amount || 0).toFixed(2)}€
              </span>
            </div>
            
            <div className="flex space-x-4">
              <button
                onClick={() => navigate('/orders')}
                className="flex-1 bg-gray-600 text-white py-2 rounded-xl hover:bg-gray-700 transition"
              >
                Retour aux commandes
              </button>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleDownloadInvoice}
                className="flex-1 bg-black text-white py-2 rounded-xl hover:bg-gray-900 transition"
              >
                Télécharger la facture
              </button>

              {order.status === 'shipped' && (
                <button
                  onClick={() => navigate('/products')}
                  className="flex-1 bg-indigo-600 text-white py-2 rounded-xl hover:bg-indigo-700 transition"
                >
                  Commander à nouveau
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
