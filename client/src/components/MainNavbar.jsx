import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cartAPI, isAuthenticated } from '../services/api';
import { ShoppingCart, User, Menu, X } from 'lucide-react';
import SearchAutocomplete from './SearchAutocomplete';

const MainNavbar = () => {

  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);
  const [searchValue, setSearchValue] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchValue.trim())}`);
      setSearchValue("");
    }
  };

  useEffect(() => {
    const updateCartCount = async () => {
      try {
        if (isAuthenticated()) {
          const data = await cartAPI.getCount();
          setCartCount(data.total_items || 0);
          return;
        }
        const guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
        const total = guestCart.reduce((sum, item) => sum + (item.quantity || 0), 0);
        setCartCount(total);
      } catch {
        setCartCount(0);
      }
    };
    updateCartCount();
    window.addEventListener('storage', updateCartCount);
    window.addEventListener('cartUpdated', updateCartCount);
    return () => {
      window.removeEventListener('storage', updateCartCount);
      window.removeEventListener('cartUpdated', updateCartCount);
    };
  }, []);

  useEffect(() => {
    const closeOnResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', closeOnResize);
    return () => window.removeEventListener('resize', closeOnResize);
  }, []);

  const handleNavigate = (path) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center h-16">
          {/* Mobile: menu */}
          <div className="flex items-center md:hidden w-20">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
              className="p-2 text-gray-700 hover:text-gray-900"
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Logo */}
          <div className="flex items-center flex-1 justify-center md:justify-start">
            <Link to="/" className="flex items-center">
              <img
                src="/logo.png"
                alt="BGrowth"
                className="h-8 w-auto hover:opacity-80 transition-opacity"
              />
            </Link>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className="text-gray-700 hover:text-gray-900 font-medium transition-colors"
            >
              Accueil
            </Link>
            <Link
              to="/products"
              className="text-gray-700 hover:text-gray-900 font-medium transition-colors"
            >
              Tous les produits
            </Link>
            <Link
              to="/apropos"
              className="text-gray-700 hover:text-gray-900 font-medium transition-colors"
            >
              La marque
            </Link>

            <form onSubmit={handleSearchSubmit} className="flex items-center space-x-2">
              <SearchAutocomplete
                value={searchValue}
                onChange={setSearchValue}
                onSelect={(item) => {
                  setSearchValue("");
                  navigate(`/product/${item.id}`);
                }}
                placeholder="Rechercher..."
                containerClassName="min-w-[220px]"
                inputClassName="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg p-2 flex items-center justify-center"
                aria-label="Rechercher"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" />
                </svg>
              </button>
            </form>
          </div>

          {/* Icons */}
          <div className="flex items-center justify-end space-x-3 md:space-x-4 w-20 md:w-auto">
            <Link
              to="/Panier"
              className="relative p-2 text-gray-700 hover:text-gray-900 transition-colors"
            >
              <ShoppingCart size={24} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            <Link
              to={isAuthenticated() ? "/profile" : "/login"}
              className="p-2 text-gray-700 hover:text-gray-900 transition-colors"
            >
              <User size={24} />
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white shadow-sm">
          <div className="px-4 py-4 space-y-3">
            <button
              type="button"
              onClick={() => handleNavigate('/')}
              className="block w-full text-left text-gray-700 font-medium"
            >
              Accueil
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('/products')}
              className="block w-full text-left text-gray-700 font-medium"
            >
              Tous les produits
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('/apropos')}
              className="block w-full text-left text-gray-700 font-medium"
            >
              La marque
            </button>

            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <SearchAutocomplete
                value={searchValue}
                onChange={setSearchValue}
                onSelect={(item) => {
                  setSearchValue("");
                  setMobileOpen(false);
                  navigate(`/product/${item.id}`);
                }}
                placeholder="Rechercher..."
                containerClassName="flex-1"
                inputClassName="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg p-2"
                aria-label="Rechercher"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      )}
    </nav>
  );
};

export default MainNavbar;
