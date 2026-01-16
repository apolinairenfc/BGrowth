import React from "react";
import { Button } from "../../../../components/ui/button";
import { useNavigate } from "react-router-dom";

export const MainContentSection = () => {
    const navigate = useNavigate();

return (
    <section className="flex flex-col w-full items-center justify-center">
        <div className="w-full max-w-7xl px-2 sm:px-4">
            <div className="relative w-full h-[360px] md:h-[480px] rounded-xl overflow-hidden flex flex-col items-center justify-center">
                {/* Background video */}
                <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover z-0"
                >
                    <source src="/hero-video.mp4" type="video/mp4" />
                    {/* Fallback pour les navigateurs qui ne supportent pas la vidéo */}
                    Votre navigateur ne supporte pas les vidéos HTML5.
                </video>
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-black/60 z-10" />
                {/* Content */}
                <div className="relative z-20 flex flex-col items-center gap-3 max-w-[884px] text-center px-4">
                    <h1 className="font-bold text-white text-3xl md:text-5xl tracking-[-1.5px] md:tracking-[-2.00px] leading-tight md:leading-[60px] [font-family:'Space_Grotesk',Helvetica] flex flex-wrap items-center justify-center gap-3">
                        <span>Repoussez vos limites avec</span>
                        <img 
                            src="/logo.png" 
                            alt="BGrowth" 
                            className="h-10 md:h-16 w-auto brightness-0 invert inline-block" 
                        />
                    </h1>

                    <p className="font-normal text-white text-sm md:text-base tracking-[0] leading-6 [font-family:'Space_Grotesk',Helvetica]">
                        Élévez votre parcours fitness avec nos compléments, vêtements 
                        et accessoires premium conçus pour des performances optimales.
                    </p>

                    <Button
                    className="mt-6 md:mt-8 bg-[#a8c9d6] text-[#111416] hover:bg-[#8fb9c9] font-bold text-sm md:text-base [font-family:'Space_Grotesk',Helvetica] px-6 py-2 rounded-full"
                    onClick={() => navigate("/products")}
                    >
                        Découvrir nos produits
                    </Button>

                </div>
            </div>
        </div>
    </section>
);
};
