import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { cartAPI, ordersAPI, isAuthenticated } from '../services/api';
import StripeCheckout from '../components/StripeCheckout';

export default function CheckoutPage() {
  const FREE_SHIPPING_THRESHOLD = 50;
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [checkoutSelection, setCheckoutSelection] = useState(null);
  const [orderReference, setOrderReference] = useState(localStorage.getItem('checkout_reference'));
  const [creatingOrder, setCreatingOrder] = useState(false);
  const hasCreatedOrder = useRef(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    const selection = localStorage.getItem('checkout_selection');
    if (!selection) {
      navigate('/shipping');
      return;
    }
    setCheckoutSelection(JSON.parse(selection));
    fetchCartItems();
  }, [navigate]);

  const fetchCartItems = async () => {
    try {
      setLoading(true);
      const data = await cartAPI.getItems();
      setCartItems(data || []);
    } catch (err) {
      console.error('Erreur lors du chargement du panier:', err);
      setPaymentError('Erreur lors du chargement du panier');
    } finally {
      setLoading(false);
    }
  };

  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      const price = item.price || item.product?.price || 0;
      return sum + parseFloat(price) * item.quantity;
    }, 0);
  }, [cartItems]);

  const shippingTotal = checkoutSelection?.shipping_total || 0;
  const currentSubtotal = checkoutSelection?.cart_subtotal ?? subtotal;
  const total = currentSubtotal + shippingTotal;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - currentSubtotal);

  useEffect(() => {
    if (!checkoutSelection || orderReference || hasCreatedOrder.current) {
      return;
    }

    const createOrder = async () => {
      try {
        setCreatingOrder(true);
        hasCreatedOrder.current = true;
        const response = await ordersAPI.checkout(checkoutSelection);
        setOrderReference(response.reference);
        localStorage.setItem('checkout_reference', response.reference);
      } catch (err) {
        console.error('Erreur checkout:', err);
        setPaymentError(err.message || "Impossible de creer la commande.");
      } finally {
        setCreatingOrder(false);
      }
    };

    createOrder();
  }, [checkoutSelection, orderReference]);

  const handlePaymentSuccess = async (paymentResult) => {
    try {
      if (!orderReference) {
        throw new Error("Reference de commande manquante.");
      }

      const order = await ordersAPI.markPaid(orderReference);

      // Vider le panier après paiement réussi
      await cartAPI.clear();
      localStorage.removeItem('checkout_selection');
      localStorage.removeItem('checkout_reference');
      
      // Sauvegarder les détails de commande
      setOrderDetails({
        reference: order.reference || orderReference,
        customerInfo: paymentResult.customerInfo,
        items: paymentResult.cartItems,
        total: paymentResult.total,
        status: order.status || 'paid',
        createdAt: new Date().toISOString()
      });
      
      setPaymentSuccess(true);
      
      // Déclencher l'événement pour mettre à jour le compteur panier
      window.dispatchEvent(new Event('cartUpdated'));
      
    } catch (error) {
      console.error('Erreur lors de la finalisation:', error);
      setPaymentError("Erreur lors de la création de la commande. Merci de contacter le support.");
    }
  };

  const handlePaymentError = (error) => {
    console.error('Erreur de paiement:', error);
    setPaymentError(error);
  };

  if (loading || creatingOrder) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{creatingOrder ? "Preparation de la commande..." : "Chargement du panier..."}</p>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100 py-10 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-white rounded-xl shadow-md p-8">
            <div className="text-6xl mb-4">🛒</div>
            <h1 className="text-2xl font-semibold text-gray-800 mb-4">
              Votre panier est vide
            </h1>
            <p className="text-gray-600 mb-6">
              Ajoutez des produits à votre panier avant de procéder au paiement
            </p>
            <Link
              to="/products"
              className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
            >
              Voir nos produits
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (paymentSuccess && orderDetails) {
    return (
      <div className="min-h-screen bg-gray-100 py-10 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <h1 className="text-3xl font-semibold text-gray-900 mb-2">
              Commande confirmée
            </h1>
            <p className="text-gray-600 mb-6">
              Merci pour votre achat. Votre paiement a bien été validé.
            </p>
            
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-5 mb-6 text-left">
              <div className="flex items-center justify-between text-sm text-emerald-900 mb-2">
                <span className="font-semibold">Référence</span>
                <span className="font-mono">{orderDetails.reference}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-emerald-900 mb-2">
                <span className="font-semibold">Montant payé</span>
                <span>{orderDetails.total.toFixed(2)} €</span>
              </div>
              <div className="flex items-center justify-between text-sm text-emerald-900">
                <span className="font-semibold">Confirmation</span>
                <span>{orderDetails.customerInfo.email}</span>
              </div>
            </div>

            <div className="text-left bg-gray-50 rounded-xl p-5 mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">Récapitulatif</h3>
              {orderDetails.items.map((item, index) => (
                <div key={index} className="flex justify-between py-2 border-b border-gray-200 last:border-b-0">
                  <span className="text-gray-700">
                    {item.product?.name || item.name}
                    {item.variant_label ? ` (${item.variant_label})` : ''} x{item.quantity}
                  </span>
                  <span className="font-semibold text-gray-900">
                    {((item.price || item.product?.price) * item.quantity).toFixed(2)} €
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <button
                onClick={() => navigate('/products')}
                className="w-full bg-black text-white py-3 px-6 rounded-xl hover:bg-gray-900 transition font-semibold"
              >
                Continuer mes achats
              </button>
              
              {!isAuthenticated() && (
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-left">
                  <p className="text-blue-900 text-sm mb-3">
                    Créez un compte pour suivre vos commandes et gérer vos livraisons.
                  </p>
                  <Link
                    to="/register"
                    className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                  >
                    Créer un compte
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            💳 Finaliser votre commande
          </h1>
          <p className="text-gray-600">
            Paiement sécurisé par Stripe.
          </p>
          <p className="mt-2 text-sm text-gray-500">
            {remainingForFreeShipping === 0
              ? `Livraison offerte à partir de ${FREE_SHIPPING_THRESHOLD} €`
              : `Plus que ${remainingForFreeShipping.toFixed(2)} € pour bénéficier de la livraison offerte`}
          </p>
        </div>

        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <p className="font-semibold">Site de démonstration</p>
          <p className="mt-1">
            Ne saisis pas de vraie carte. Utilise la carte test Stripe
            <span className="font-semibold"> 4242 4242 4242 4242</span>, une date future
            et un CVC au hasard (ex: 123).
          </p>
        </div>

        {paymentError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
            <strong>Erreur de paiement:</strong> {paymentError}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-md p-6">
          <StripeCheckout
            cartItems={cartItems}
            total={total}
            shippingTotal={shippingTotal}
            onSuccess={handlePaymentSuccess}
            onError={handlePaymentError}
          />
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/shipping"
            className="text-indigo-600 hover:text-indigo-800 font-medium"
          >
            ← Retour a la livraison
          </Link>
        </div>
      </div>
    </div>
  );
}
