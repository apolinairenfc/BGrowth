import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import SearchAutocomplete from "./SearchAutocomplete";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // Initialiser la query avec celle de l'URL si on est sur la page de recherche
  useEffect(() => {
    if (location.pathname === '/search') {
      const urlParams = new URLSearchParams(location.search);
      const currentQuery = urlParams.get('q');
      if (currentQuery && currentQuery !== query) {
        setQuery(currentQuery);
      }
    }
  }, [location.search, location.pathname]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedQuery = query.trim();
    if (trimmedQuery !== "") {
      // Si on est déjà sur la page de recherche, mettre à jour seulement le paramètre q
      if (location.pathname === '/search') {
        const newUrl = `/search?q=${encodeURIComponent(trimmedQuery)}`;
        if (location.pathname + location.search !== newUrl) {
          navigate(newUrl, { replace: true });
        }
      } else {
        navigate(`/search?q=${encodeURIComponent(trimmedQuery)}`);
      }
    }
  };

  const handleSelectSuggestion = (item) => {
    navigate(`/product/${item.id}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center justify-center w-full max-w-xl mx-auto mt-10 p-4"
    >
      <SearchAutocomplete
        value={query}
        onChange={setQuery}
        onSelect={handleSelectSuggestion}
        placeholder="Rechercher un produit..."
        containerClassName="w-full"
        inputClassName="p-2 border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
      <button
        type="submit"
        className="ml-2 px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition"
      >
        Rechercher
      </button>
    </form>
  );
}
