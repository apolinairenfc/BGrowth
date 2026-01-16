import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cartAPI, isAuthenticated } from '../services/api';

export default function CartCounter() {
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchCartCount = async () => {
    if (!isAuthenticated()) {
      setCartCount(0);
      return;
    }

    try {
      setLoading(true);
      const data = await cartAPI.getCount();
      setCartCount(data.total_items || 0);
    } catch (err) {
      console.error("Erreur lors du chargement du compteur panier:", err);
      setCartCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCartCount();
    
    // Écouter les événements de changement de panier
    const handleCartUpdate = () => fetchCartCount();
    window.addEventListener('cartUpdated', handleCartUpdate);
    
    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
    };
  }, []);

  return (
    <Link 
      to="/Panier" 
      className="relative inline-flex items-center p-2 text-gray-700 hover:text-indigo-600 transition-colors"
      title="Voir le panier"
    >
      <svg 
        className="h-6 w-6" 
        fill="none" 
        viewBox="0 0 24 24" 
        stroke="currentColor"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 6h12l-2-6M16 17a2 2 0 11-4 0" 
        />
      </svg>
      
      {cartCount > 0 && !loading && (
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
          {cartCount > 99 ? '99+' : cartCount}
        </span>
      )}
      
      {loading && (
        <span className="absolute -top-1 -right-1 bg-gray-400 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
        </span>
      )}
    </Link>
  );
}
