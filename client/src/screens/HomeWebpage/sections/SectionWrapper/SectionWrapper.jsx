import React from "react";
import { Card, CardContent } from "../../../../components/ui/card";

export const SectionWrapper = () => {
  // Product data for mapping
  const products = [
    {
      image: "https://c.animaapp.com/mdinpj2wKfUWNG/img/depth-7--frame-0.png",
      title: "Protein Powder",
      description: "High-quality protein for muscle growth and recovery.",
    },
    {
      image: "https://c.animaapp.com/mdinpj2wKfUWNG/img/depth-7--frame-0-1.png",
      title: "Training Apparel",
      description: "Performance-driven apparel for optimal workouts.",
    },
    {
      image: "https://c.animaapp.com/mdinpj2wKfUWNG/img/depth-7--frame-0-2.png",
      title: "Fitness Accessories",
      description: "Essential accessories to enhance your training.",
    },
  ];

  return (
    <section className="flex flex-col items-start gap-3 p-4 w-full">
      <div className="flex flex-wrap gap-3 w-full">
        {products.map((product, index) => (
          <Card
            key={index}
            className="flex-1 min-w-[301px] border-none shadow-none"
          >
            <CardContent className="flex flex-col items-start gap-3 p-0 pb-3">
              <div
                className="w-full h-[301px] rounded-xl bg-cover bg-center"
                style={{ backgroundImage: `url(${product.image})` }}
              />
              <div className="flex flex-col items-start w-full">
                <h3 className="w-full mt-[-1px] font-medium text-[#111416] text-base leading-6 font-['Space_Grotesk',Helvetica]">
                  {product.title}
                </h3>
                <p className="w-full mt-[-1px] font-normal text-[#6d777c] text-sm leading-[21px] font-['Space_Grotesk',Helvetica]">
                  {product.description}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};
