import React from "react";
import { Card, CardContent } from "../../../../components/ui/card";
import { useNavigate } from "react-router-dom";

export const CategoryProductsSection = ({ categoryData }) => {
  const navigate = useNavigate();

  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  if (!categoryData || !categoryData.products || categoryData.products.length === 0) {
    return (
      <section className="flex items-start self-stretch w-full">
        <div className="flex items-start gap-3 p-4 w-full">
          <div className="text-gray-500 text-center w-full">
            Aucun produit disponible dans cette catégorie.
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="flex items-start self-stretch w-full">
      <div className="flex gap-4 w-full overflow-x-auto sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-4 p-2 sm:p-4 snap-x snap-mandatory">
        {categoryData.products.map((product) => (
          <Card
            key={product.id}
            className="flex flex-col flex-shrink-0 w-[60%] sm:w-auto rounded-lg border-none cursor-pointer hover:transform hover:scale-[1.02] transition-transform duration-200 snap-start"
            onClick={() => handleProductClick(product.id)}
          >
            <CardContent className="p-0">
              <div className="flex flex-col gap-4">
                <div className="w-full h-56 md:h-[301px] rounded-xl bg-gray-100 flex items-center justify-center">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-contain p-3"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-500">
                      <span className="text-sm">Image non disponible</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col">
                  <h3 className="font-medium text-[#111416] text-base leading-6 font-['Space_Grotesk',Helvetica]">
                    {product.name}
                  </h3>
                  <p className="font-normal text-[#6d777c] text-sm leading-[21px] font-['Space_Grotesk',Helvetica] mb-2">
                    {product.description}
                  </p>
                  <div className="flex justify-between items-center">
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
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};
