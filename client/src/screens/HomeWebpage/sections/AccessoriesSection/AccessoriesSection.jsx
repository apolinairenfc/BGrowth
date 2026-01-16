import React from "react";
import { Card, CardContent } from "../../../../components/ui/card";

export const AccessoriesSection = () => {
  // Data for accessories cards to enable mapping
  const accessories = [
    {
      id: 1,
      title: "Resistance Bands",
      description: "Versatile bands for strength training and rehabilitation.",
      imageUrl:
        "https://c.animaapp.com/mdinpj2wKfUWNG/img/depth-7--frame-0-9.png",
    },
    {
      id: 2,
      title: "Yoga Mat",
      description: "Comfortable and non-slip mat for yoga and stretching.",
      imageUrl:
        "https://c.animaapp.com/mdinpj2wKfUWNG/img/depth-7--frame-0-10.png",
    },
    {
      id: 3,
      title: "Water Bottle",
      description: "Durable and leak-proof bottle to stay hydrated.",
      imageUrl:
        "https://c.animaapp.com/mdinpj2wKfUWNG/img/depth-7--frame-0-11.png",
    },
  ];

  return (
    <section className="flex items-start self-stretch w-full">
      <div className="flex items-start gap-3 p-4 flex-1">
        {accessories.map((accessory) => (
          <Card
            key={accessory.id}
            className="flex flex-col min-w-60 items-start gap-4 flex-1 self-stretch rounded-lg border-none"
          >
            <div
              className="relative self-stretch w-full h-[301px] rounded-xl"
              style={{
                background: `url(${accessory.imageUrl}) 50% 50% / cover`,
              }}
            />
            <CardContent className="flex flex-col items-start p-0 w-full">
              <h3 className="self-stretch mt-[-1.00px] font-medium text-[#111416] text-base leading-6 font-['Space_Grotesk',Helvetica]">
                {accessory.title}
              </h3>
              <p className="self-stretch mt-[-1.00px] font-normal text-[#6d777c] text-sm leading-[21px] font-['Space_Grotesk',Helvetica]">
                {accessory.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};
