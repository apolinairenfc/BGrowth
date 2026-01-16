import React, { useEffect, useState } from "react";
import { homeAPI, productsAPI } from "../../services/api";
import { FeaturedProductsSection } from "./sections/FeaturedProductsSection/FeaturedProductsSection";
import { MainContentSection } from "./sections/MainContentSection/MainContentSection";
import { FeaturedProductsReal } from "./sections/FeaturedProductsReal/FeaturedProductsReal";
import { CategoryProductsSection } from "./sections/CategoryProductsSection/CategoryProductsSection";
import { ApparelSection } from "./sections/ApparelSection/ApparelSection";
import { SupplementsSection } from "./sections/SupplementsSection/SupplementsSection";

export const HomeWebpage = () => {
  const [categoriesData, setCategoriesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  useEffect(() => {
    fetchCategoriesData();
  }, []);

  useEffect(() => {
    const seen = localStorage.getItem("bgrowth_disclaimer_seen");
    if (!seen) {
      setShowDisclaimer(true);
    }
  }, []);

  const fetchCategoriesData = async () => {
    try {
      setLoading(true);
      const data = await productsAPI.getCategories();
      setCategoriesData(data);
    } catch (err) {
      setError("Erreur lors du chargement des catégories");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex flex-col w-full min-h-screen bg-white"
      data-model-id="19:759"
    >
      {showDisclaimer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Bienvenue sur BGrowth
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              BGrowth est un site e-commerce de démonstration. Tu peux explorer le catalogue,
              ajouter des produits au panier, choisir une option de livraison et simuler le paiement.
              Aucune commande réelle n’est créée et aucun paiement n’est encaissé.
              N’utilise pas de vraie carte bancaire. Pour simuler un paiement, utilise la carte
              Stripe <span className="font-semibold">4242 4242 4242 4242</span> (date future et CVC au choix).
            </p>
            <button
              type="button"
              onClick={() => {
                localStorage.setItem("bgrowth_disclaimer_seen", "1");
                setShowDisclaimer(false);
              }}
              className="mt-5 w-full rounded-xl bg-black py-3 text-white font-semibold hover:bg-gray-900 transition"
            >
              J’ai compris
            </button>
          </div>
        </div>
      )}
      <div className="flex flex-col w-full items-center relative bg-white">
        <FeaturedProductsSection />

        <div className="w-full flex justify-center px-4 md:px-10 lg:px-20 py-5">
          <div className="flex flex-col w-full max-w-[960px]">
            <MainContentSection />

            <div className="w-full py-5">
              <h2 className="px-4 pb-3 [font-family:'Space_Grotesk',Helvetica] font-bold text-[#111416] text-[22px] leading-7">
                Produits phares
              </h2>
              <FeaturedProductsReal />
            </div>

            {loading ? (
              <div className="w-full py-10 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                <p className="mt-2 text-gray-600">Chargement des catégories...</p>
              </div>
            ) : error ? (
              <div className="w-full py-10 text-center text-red-600">
                {error}
              </div>
            ) : (
              categoriesData.map((category) => (
                <div key={category.id} className="w-full py-5">
                  <h2 className="px-4 pb-3 [font-family:'Space_Grotesk',Helvetica] font-bold text-[#111416] text-[22px] leading-7">
                    {category.name?.replace(/Vêtements\s*\(Merch\)/i, 'Vêtements')}
                  </h2>
                  <CategoryProductsSection categoryData={category} />
                </div>
              ))
            )}

            <ApparelSection />
          </div>
        </div>

        <SupplementsSection />
      </div>
    </div>
  );
};
