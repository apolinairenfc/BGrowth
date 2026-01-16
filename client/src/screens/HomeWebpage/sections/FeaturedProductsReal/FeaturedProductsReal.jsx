import React, { useEffect, useState } from "react";
import { homeAPI } from "../../../../services/api";
import { Card, CardContent } from "../../../../components/ui/card";
import { useNavigate } from "react-router-dom";

export const FeaturedProductsReal = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      setLoading(true);
      const data = await homeAPI.getFeaturedProducts();
      setProducts(data);
    } catch (err) {
      setError("Erreur lors du chargement des produits phares");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  if (loading) {
    return (
      <section className="flex flex-col items-start gap-3 p-4 w-full">
        <div className="flex gap-3 w-full overflow-x-auto sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="flex-shrink-0 w-[60%] sm:w-auto border-none shadow-none">
              <CardContent className="flex flex-col items-start gap-3 p-0 pb-3">
                <div className="w-full h-56 sm:h-[301px] rounded-xl bg-gray-200 animate-pulse" />
                <div className="flex flex-col items-start w-full">
                  <div className="w-3/4 h-6 bg-gray-200 rounded animate-pulse mb-2" />
                  <div className="w-full h-4 bg-gray-200 rounded animate-pulse" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="flex flex-col items-start gap-3 p-4 w-full">
        <div className="text-red-600 text-center w-full">{error}</div>
      </section>
    );
  }

  return (
    <section className="flex flex-col items-start gap-3 p-4 w-full">
      <div className="flex gap-3 w-full overflow-x-auto sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-4 snap-x snap-mandatory">
        {products.map((product) => (
          <Card
            key={product.id}
            className="flex-shrink-0 w-[60%] sm:w-auto border-none shadow-none cursor-pointer hover:transform hover:scale-[1.02] transition-transform duration-200 snap-start"
            onClick={() => handleProductClick(product.id)}
          >
            <CardContent className="flex flex-col items-start gap-3 p-0 pb-3">
              <div className="w-full h-56 sm:h-[301px] rounded-xl bg-gray-100 flex items-center justify-center">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-contain p-3"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500">
                    <span className="text-sm">Image non disponible</span>
                  </div>
                )}
              </div>
              <div className="flex flex-col items-start w-full">
                <h3 className="w-full mt-[-1px] font-medium text-[#111416] text-base leading-6 font-['Space_Grotesk',Helvetica]">
                  {product.name}
                </h3>
                <p className="w-full mt-[-1px] font-normal text-[#6d777c] text-sm leading-[21px] font-['Space_Grotesk',Helvetica] mb-1">
                  {product.description}
                </p>
                <div className="flex justify-between items-center w-full">
                  <span className="font-bold text-[#111416] text-lg">
                    {parseFloat(product.price).toFixed(2)} €
                  </span>
                  {product.view_count > 0 && (
                    <span className="text-xs text-[#6d777c] bg-gray-100 px-2 py-1 rounded">
                      {product.view_count} vues
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};
