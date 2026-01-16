import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cartAPI, getCurrentUser, isAuthenticated, shippingAPI } from "../services/api";

const defaultAddress = {
  name: "",
  street1: "",
  city: "",
  zip: "",
  country: "FR",
  phone: "",
  email: ""
};

export default function ShippingStep() {
  const FREE_SHIPPING_THRESHOLD = 50;
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState(defaultAddress);
  const [shippoShipmentId, setShippoShipmentId] = useState(null);
  const [strategy, setStrategy] = useState("split_5kg");
  const [rates, setRates] = useState([]);
  const [selectedRateId, setSelectedRateId] = useState("");
  const [selectedRate, setSelectedRate] = useState(null);
  const [error, setError] = useState(null);
  const [ratesLoading, setRatesLoading] = useState(false);
  const [step, setStep] = useState("address");

  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      setAddress((prev) => ({
        ...prev,
        name: `${user.firstname || ""} ${user.lastname || ""}`.trim(),
        street1: user.address || "",
        city: user.city || "",
        zip: user.postal_code || "",
        phone: user.phone || "",
        email: user.email || ""
      }));
    }
    fetchCartItems();
  }, []);

  const fetchCartItems = async () => {
    try {
      setLoading(true);
      const data = await cartAPI.getItems();
      setCartItems(data || []);
    } catch (err) {
      setError("Erreur lors du chargement du panier");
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
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const buildItemsPayload = () => {
    return cartItems.map((item) => ({
      product_id: item.product_id || item.product?.id,
      product_name: item.product?.name || item.name,
      quantity: item.quantity,
      variant_id: item.variant_id || item.variant?.id || null,
      variant_label: item.variant_label || null
    }));
  };

  const handleAddressChange = (event) => {
    const { name, value } = event.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const validateAddress = () => {
    if (!address.name || !address.street1 || !address.city || !address.zip || !address.phone) {
      return "Merci de remplir tous les champs obligatoires.";
    }
    return null;
  };

  const handleFetchRates = async () => {
    const validationError = validateAddress();
    if (validationError) {
      setError(validationError);
      return false;
    }

    setError(null);
    setRatesLoading(true);
    setRates([]);
    setSelectedRateId("");
    setSelectedRate(null);

    try {
      const payload = {
        cart_subtotal: subtotal,
        shipping_groups: [
          {
            address,
            items: buildItemsPayload()
          }
        ]
      };

      const response = await shippingAPI.getRates(payload, strategy);
      const group = response?.groups?.[0] || null;
      const groupRates = group?.rates || [];
      setRates(groupRates);
      if (groupRates.length > 0) {
        setSelectedRateId(groupRates[0].rate_id);
        setSelectedRate(groupRates[0]);
      }
      if (group?.shippo_shipment_id) {
        setShippoShipmentId(group.shippo_shipment_id);
      }
      return true;
    } catch (err) {
      setError(err.message || "Impossible de calculer les frais de port");
      return false;
    } finally {
      setRatesLoading(false);
    }
  };

  const handleProceedToRates = async () => {
    setError(null);
    const ok = await handleFetchRates();
    if (ok) {
      setStep("rates");
    }
  };

  const handleRateSelect = (rate) => {
    setSelectedRateId(rate.rate_id);
    setSelectedRate(rate);
  };

  const handleContinue = () => {
    if (!selectedRate) {
      setError("Veuillez choisir un mode de livraison.");
      return;
    }

    const selection = {
      cart_subtotal: subtotal,
      strategy,
      shipping_groups: [
        {
          address,
          shippo_shipment_id: shippoShipmentId,
          items: buildItemsPayload()
        }
      ],
      selected_rates: [
        {
          group_index: 0,
          rate_id: selectedRate.rate_id
        }
      ],
      selected_rate: selectedRate,
      shipping_total: selectedRate.amount
    };

    localStorage.removeItem("checkout_reference");
    localStorage.setItem("checkout_selection", JSON.stringify(selection));

    if (!isAuthenticated()) {
      navigate("/login", { state: { from: "/shipping" } });
      return;
    }

    navigate("/checkout");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 py-10 px-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto" />
          <p className="mt-4 text-gray-600">Chargement du panier...</p>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100 py-10 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-white rounded-xl shadow-md p-8">
            <h1 className="text-2xl font-semibold text-gray-800 mb-4">
              Votre panier est vide
            </h1>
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

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {step === "address" ? "Adresse de livraison" : "Mode de livraison"}
          </h1>
          <p className="text-gray-600">
            {step === "address"
              ? "Renseignez votre adresse pour continuer."
              : "Choisissez votre mode de livraison avant le paiement."}
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {step === "address" ? (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Adresse de livraison</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="name"
                    placeholder="Nom complet *"
                    value={address.name}
                    onChange={handleAddressChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Telephone *"
                    value={address.phone}
                    onChange={handleAddressChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <input
                    type="text"
                    name="street1"
                    placeholder="Adresse *"
                    value={address.street1}
                    onChange={handleAddressChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg md:col-span-2"
                  />
                  <input
                    type="text"
                    name="city"
                    placeholder="Ville *"
                    value={address.city}
                    onChange={handleAddressChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <input
                    type="text"
                    name="zip"
                    placeholder="Code postal *"
                    value={address.zip}
                    onChange={handleAddressChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={address.email}
                    onChange={handleAddressChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg md:col-span-2"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleProceedToRates}
                  disabled={ratesLoading}
                  className="mt-6 w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition disabled:bg-gray-400"
                >
                  {ratesLoading ? "Calcul en cours..." : "Passer aux modes de livraison"}
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">Modes de livraison</h2>
                  <select
                    value={strategy}
                    onChange={(event) => setStrategy(event.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="split_5kg">Split 5kg (recommande)</option>
                    <option value="single_parcel">Colis unique</option>
                  </select>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                  <span>Adresse: {address.street1}, {address.zip} {address.city}</span>
                  <button
                    type="button"
                    onClick={() => setStep("address")}
                    className="text-indigo-600 hover:text-indigo-800"
                  >
                    Modifier
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleFetchRates}
                  disabled={ratesLoading}
                  className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition disabled:bg-gray-400"
                >
                  {ratesLoading ? "Calcul en cours..." : "Recalculer les frais de port"}
                </button>

                <div className="mt-4 space-y-3">
                  {rates.map((rate) => (
                    <label key={rate.rate_id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-800">
                          {rate.carrier} - {rate.service}
                        </p>
                        <p className="text-sm text-gray-500">
                          {rate.est_days ? `Livraison estimee: ${rate.est_days} jours` : "Delai non renseigne"}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-semibold text-gray-800">
                          {rate.amount.toFixed(2)} €
                        </span>
                        <input
                          type="radio"
                          name="shipping_rate"
                          value={rate.rate_id}
                          checked={selectedRateId === rate.rate_id}
                          onChange={() => handleRateSelect(rate)}
                        />
                      </div>
                    </label>
                  ))}
                  {!ratesLoading && rates.length === 0 && (
                    <p className="text-gray-500 text-sm">Calculez les frais pour afficher les options.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 h-fit">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Resume</h2>
            <div className="space-y-2 text-sm text-gray-700">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>{item.product?.name || item.name} x{item.quantity}</span>
                  <span>{((item.price || item.product?.price) * item.quantity).toFixed(2)} €</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 mt-4 pt-4 space-y-2 text-sm text-gray-700">
              <div className="flex justify-between">
                <span>Sous-total</span>
                <span>{subtotal.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between">
                <span>Livraison</span>
                <span>{selectedRate ? `${selectedRate.amount.toFixed(2)} €` : "--"}</span>
              </div>
              <div className="text-xs text-gray-500">
                {remainingForFreeShipping === 0
                  ? `Livraison offerte à partir de ${FREE_SHIPPING_THRESHOLD} €`
                  : `Plus que ${remainingForFreeShipping.toFixed(2)} € pour bénéficier de la livraison offerte`}
              </div>
              <div className="flex justify-between font-semibold text-gray-800">
                <span>Total</span>
                <span>{(subtotal + (selectedRate?.amount || 0)).toFixed(2)} €</span>
              </div>
            </div>

            {step === "rates" && (
              <button
                type="button"
                onClick={handleContinue}
                className="mt-6 w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition"
              >
                Continuer vers le paiement
              </button>
            )}

            <Link to="/Panier" className="block mt-4 text-sm text-center text-indigo-600 hover:text-indigo-800">
              Retour au panier
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
