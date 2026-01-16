import React from "react";
import { Card, CardContent } from "../../../../components/ui/card";

export const CommunitySection = () => {
  // Product data for mapping
  const products = [
    {
      image: "https://c.animaapp.com/mdinpj2wKfUWNG/img/depth-7--frame-0-6.png",
      title: "Performance T-Shirt",
      description: "Lightweight and breathable fabric for maximum comfort.",
    },
    {
      image: "https://c.animaapp.com/mdinpj2wKfUWNG/img/depth-7--frame-0-7.png",
      title: "Training Shorts",
      description: "Flexible and durable shorts for any workout.",
    },
    {
      image: "https://c.animaapp.com/mdinpj2wKfUWNG/img/depth-7--frame-0-8.png",
      title: "Compression Leggings",
      description: "Supportive leggings for enhanced performance.",
    },
  ];

  return (
    <section className="flex items-start self-stretch w-full">
      <div className="flex items-start gap-3 p-4 w-full">
        {products.map((product, index) => (
          <Card
            key={index}
            className="flex flex-col min-w-60 items-start gap-4 flex-1 self-stretch rounded-lg border-none"
          >
            <div className="relative self-stretch w-full h-[301px] rounded-xl overflow-hidden">
              <div
                className="w-full h-full bg-cover bg-center rounded-xl"
                style={{ backgroundImage: `url(${product.image})` }}
              />
            </div>
            <CardContent className="flex flex-col items-start p-0 w-full">
              <h3 className="self-stretch mt-[-1.00px] font-medium text-[#111416] text-base leading-6 font-['Space_Grotesk',Helvetica]">
                {product.title}
              </h3>
              <p className="self-stretch mt-[-1.00px] font-normal text-[#6d777c] text-sm leading-[21px] font-['Space_Grotesk',Helvetica]">
                {product.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};
