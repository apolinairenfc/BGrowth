import React, { useEffect, useState } from 'react';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { stripePromise } from '../config/stripe';
import { apiRequest } from '../services/api';

const CheckoutForm = ({ cartItems, total, shippingTotal, onSuccess, onError }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    phone: ''
  });

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
      },
      invalid: {
        color: '#9e2146',
      },
    },
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    // Validation des champs requis
    if (!customerInfo.name || !customerInfo.email) {
      onError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setProcessing(true);

    const cardElement = elements.getElement(CardElement);

    try {
      const { client_secret } = await apiRequest('/api/payments/create-intent', {
        method: 'POST',
        body: JSON.stringify({ shipping_total: shippingTotal || 0 })
      });

      const result = await stripe.confirmCardPayment(client_secret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: customerInfo.name,
            email: customerInfo.email,
            address: {
              line1: customerInfo.address,
              city: customerInfo.city,
              postal_code: customerInfo.postalCode,
            },
          },
        },
      });

      if (result.error) {
        console.error('Erreur Stripe:', result.error);
        onError(result.error.message);
      } else if (result.paymentIntent && result.paymentIntent.status === 'succeeded') {
        onSuccess({
          paymentIntentId: result.paymentIntent.id,
          customerInfo,
          cartItems,
          total,
          paymentId: result.paymentIntent.id,
          status: result.paymentIntent.status
        });
      } else {
        onError('Paiement non finalisé');
      }
    } catch (error) {
      console.error('Erreur paiement:', error);
      onError(error.message || 'Erreur de paiement');
    } finally {
      setProcessing(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const getShippingAddress = () => {
    try {
      const raw = localStorage.getItem('checkout_selection');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const addr = parsed?.shipping_groups?.[0]?.address || null;
      return addr;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const shippingAddress = getShippingAddress();
    if (!shippingAddress) {
      setSameAsShipping(false);
      return;
    }
    setCustomerInfo((prev) => ({
      ...prev,
      name: shippingAddress.name || prev.name,
      email: shippingAddress.email || prev.email,
      address: shippingAddress.street1 || prev.address,
      city: shippingAddress.city || prev.city,
      postalCode: shippingAddress.zip || prev.postalCode,
      phone: shippingAddress.phone || prev.phone,
    }));
  }, []);

  const handleSameAsShipping = () => {
    const next = !sameAsShipping;
    setSameAsShipping(next);
    if (next) {
      const shippingAddress = getShippingAddress();
      if (shippingAddress) {
        setCustomerInfo((prev) => ({
          ...prev,
          name: shippingAddress.name || prev.name,
          email: shippingAddress.email || prev.email,
          address: shippingAddress.street1 || prev.address,
          city: shippingAddress.city || prev.city,
          postalCode: shippingAddress.zip || prev.postalCode,
          phone: shippingAddress.phone || prev.phone,
        }));
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Informations client */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">
          📋 Informations de facturation
        </h3>
        <label className="flex items-center gap-2 text-sm text-gray-600 mb-4">
          <input
            type="checkbox"
            checked={sameAsShipping}
            onChange={handleSameAsShipping}
            className="h-4 w-4 rounded border-gray-300"
          />
          Utiliser les mêmes informations que la livraison
        </label>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            name="name"
            placeholder="Nom complet *"
            value={customerInfo.name}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          
          <input
            type="email"
            name="email"
            placeholder="Email *"
            value={customerInfo.email}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          
          <input
            type="text"
            name="address"
            placeholder="Adresse *"
            value={customerInfo.address}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 md:col-span-2"
          />
          
          <input
            type="text"
            name="city"
            placeholder="Ville *"
            value={customerInfo.city}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          
          <input
            type="text"
            name="postalCode"
            placeholder="Code postal *"
            value={customerInfo.postalCode}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          
          <input
            type="tel"
            name="phone"
            placeholder="Téléphone (optionnel)"
            value={customerInfo.phone}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 md:col-span-2"
          />
        </div>
      </div>

      {/* Informations carte */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">
          💳 Informations de paiement
        </h3>
        
        <div className="bg-white p-3 border border-gray-300 rounded-lg">
          <CardElement options={cardElementOptions} />
        </div>
        
        <p className="text-sm text-gray-500 mt-2">
          🔒 Vos informations de paiement sont sécurisées par Stripe
        </p>
      </div>

      {/* Récapitulatif */}
      <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200">
        <h3 className="text-lg font-semibold mb-2 text-indigo-800">
          📊 Récapitulatif de la commande
        </h3>
        <div className="space-y-2 text-sm">
          {cartItems.map((item, index) => (
            <div key={index} className="flex justify-between text-indigo-700">
              <span>{item.product?.name || item.name} x{item.quantity}</span>
              <span>{((item.price || item.product?.price) * item.quantity).toFixed(2)} €</span>
            </div>
          ))}
          <div className="flex justify-between text-indigo-700">
            <span>Livraison</span>
            <span>{(shippingTotal || 0).toFixed(2)} €</span>
          </div>
          <div className="border-t border-indigo-200 pt-2 font-semibold text-indigo-800">
            <div className="flex justify-between">
              <span>Total:</span>
              <span>{total.toFixed(2)} €</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bouton de paiement */}
      <button
        type="submit"
        disabled={!stripe || processing || !customerInfo.name || !customerInfo.email}
        className="w-full bg-black text-white py-4 px-6 rounded-xl font-semibold text-lg hover:bg-gray-900 transition disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {processing ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
            Validation en cours...
          </>
        ) : (
          <>
            Confirmer et payer {total.toFixed(2)} €
          </>
        )}
      </button>
    </form>
  );
};

const StripeCheckout = ({ cartItems, total, shippingTotal, onSuccess, onError }) => {
  // Options dynamiques pour Elements (sans amount car on utilise createToken)
  const elementsOptions = {
    appearance: {
      theme: 'stripe',
      variables: {
        colorPrimary: '#0066cc',
        colorBackground: '#ffffff',
        colorText: '#30313d',
        colorDanger: '#df1b41',
        fontFamily: 'system-ui, sans-serif',
        spacingUnit: '4px',
        borderRadius: '6px',
      },
    },
  };

  return (
    <Elements stripe={stripePromise} options={elementsOptions}>
      <CheckoutForm 
        cartItems={cartItems} 
        total={total} 
        shippingTotal={shippingTotal}
        onSuccess={onSuccess} 
        onError={onError} 
      />
    </Elements>
  );
};

export default StripeCheckout;
