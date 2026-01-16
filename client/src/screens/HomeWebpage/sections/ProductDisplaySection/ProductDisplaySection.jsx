import React from "react";
import { Card, CardContent } from "../../../../components/ui/card";

export const ProductDisplaySection = () => {
  // Product data array for mapping
  const products = [
    {
      id: 1,
      image: "https://c.animaapp.com/mdinpj2wKfUWNG/img/depth-7--frame-0-3.png",
      title: "Whey Protein Isolate",
      description: "Fast-absorbing protein for post-workout recovery.",
    },
    {
      id: 2,
      image: "https://c.animaapp.com/mdinpj2wKfUWNG/img/depth-7--frame-0-4.png",
      title: "Creatine Monohydrate",
      description: "Enhances strength and power output.",
    },
    {
      id: 3,
      image: "https://c.animaapp.com/mdinpj2wKfUWNG/img/depth-7--frame-0-5.png",
      title: "Pre-Workout Formula",
      description: "Boosts energy and focus for intense training.",
    },
  ];

  return (
    <section className="flex items-start self-stretch w-full">
      <div className="flex items-start gap-3 p-4 w-full">
        {products.map((product) => (
          <Card
            key={product.id}
            className="flex flex-col min-w-60 flex-1 rounded-lg border-none"
          >
            <CardContent className="p-0">
              <div className="flex flex-col gap-4">
                <div
                  className="w-full h-[301px] rounded-xl bg-cover bg-center"
                  style={{ backgroundImage: `url(${product.image})` }}
                />
                <div className="flex flex-col">
                  <h3 className="font-medium text-[#111416] text-base leading-6 font-['Space_Grotesk',Helvetica]">
                    {product.title}
                  </h3>
                  <p className="font-normal text-[#6d777c] text-sm leading-[21px] font-['Space_Grotesk',Helvetica]">
                    {product.description}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};
