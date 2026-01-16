import React from "react";
import { Button } from "../../../../components/ui/button";
import { Card, CardContent } from "../../../../components/ui/card";

export const ApparelSection = () => {
  return (
    <section className="w-full py-12 md:py-20 px-4 md:px-10">
      <Card className="max-w-2xl mx-auto border-none shadow-none">
        <CardContent className="flex flex-col items-center justify-center space-y-6 md:space-y-8 p-4 md:p-6">
          <div className="flex flex-col items-center space-y-4 text-center">
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-3">
              <span className="text-2xl md:text-4xl font-bold tracking-tight [font-family:'Space_Grotesk',Helvetica] text-[#111416]">
                Rejoignez la
              </span>
              <img 
                src="/logo.png" 
                alt="BGrowth" 
                className="h-8 md:h-10 w-auto" 
              />
              <span className="text-2xl md:text-4xl font-bold tracking-tight [font-family:'Space_Grotesk',Helvetica] text-[#111416]">
                Communauté
              </span>
            </div>
            <p className="text-sm md:text-base [font-family:'Space_Grotesk',Helvetica] text-[#111416]">
              Restez informé des nouveaux produits, offres exclusives et conseils fitness.
            </p>
          </div>

          <Button
            className="bg-[#a8c9d6] text-[#111416] hover:bg-[#a8c9d6]/90 font-bold [font-family:'Space_Grotesk',Helvetica] px-6 h-11 md:h-12 rounded-full"
            onClick={() => window.location.href = '/register'}
          >
            Inscription
          </Button>
        </CardContent>
      </Card>
    </section>
  );
};
