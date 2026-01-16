import React from 'react';

export default function AProposPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <img 
            src="/logo.png" 
            alt="BGrowth" 
            className="h-24 w-auto mx-auto mb-6 drop-shadow-lg" 
          />
          <h1 className="text-5xl font-extrabold text-gray-900 mb-4 [font-family:'Space_Grotesk',Helvetica]">
            À propos de BGrowth
          </h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto [font-family:'Space_Grotesk',Helvetica]">
            BGrowth, c’est bien plus qu’une marque : c’est une communauté de passionnés qui partagent la même envie de se dépasser, d’innover et de progresser chaque jour.
          </p>
        </div>

        {/* Section vidéo de présentation */}
        <div className="flex flex-col items-center mb-12">
          <div className="w-full max-w-3xl rounded-2xl overflow-hidden shadow-xl border-4 border-gray-200">
             <video
              src="/apropos.mp4"
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-[320px] object-cover bg-black"
              aria-label="Vidéo de présentation BGrowth"
            />
          </div>
          <span className="mt-4 text-gray-500 text-sm italic [font-family:'Space_Grotesk',Helvetica]">
            Découvrez l’esprit BGrowth en vidéo
          </span>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-10 mb-10">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 [font-family:'Space_Grotesk',Helvetica]">
            Notre Mission
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4 [font-family:'Space_Grotesk',Helvetica]">
            BGrowth est née de la passion pour l’excellence dans le domaine du fitness et de la musculation. 
            Notre mission est d’accompagner chaque sportif dans sa quête de dépassement de soi en proposant 
            des produits de qualité premium, pensés pour la performance et le bien-être.
          </p>
          <p className="text-gray-700 leading-relaxed [font-family:'Space_Grotesk',Helvetica]">
            Nous croyons que chaque entraînement est une opportunité de grandir, de repousser ses limites 
            et de devenir la meilleure version de soi-même.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-10 mb-10">
          <div className="bg-gradient-to-br from-white to-gray-100 rounded-2xl shadow-md p-8 border border-gray-100">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4 [font-family:'Space_Grotesk',Helvetica]">
              Nos Produits
            </h3>
            <ul className="text-gray-700 space-y-2 [font-family:'Space_Grotesk',Helvetica]">
              <li>• Compléments alimentaires premium</li>
              <li>• Vêtements de sport haute performance</li>
              <li>• Accessoires d’entraînement</li>
              <li>• Équipements de fitness</li>
            </ul>
          </div>

          <div className="bg-gradient-to-br from-white to-gray-100 rounded-2xl shadow-md p-8 border border-gray-100">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4 [font-family:'Space_Grotesk',Helvetica]">
               Nos Valeurs
            </h3>
            <ul className="text-gray-700 space-y-2 [font-family:'Space_Grotesk',Helvetica]">
              <li>• Qualité sans compromis</li>
              <li>• Innovation constante</li>
              <li>• Accompagnement personnalisé</li>
              <li>• Dépassement de soi</li>
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-10 text-center">
          <h3 className="text-3xl font-bold text-gray-800 mb-4 [font-family:'Space_Grotesk',Helvetica]">
            Repoussez vos limites avec BGrowth
          </h3>
          <p className="text-gray-700 mb-6 [font-family:'Space_Grotesk',Helvetica]">
            BGrowth, c’est bien plus qu’une marque : c’est un partenaire pour celles et ceux qui aspirent à se dépasser.
            Notre mission est de proposer des produits sportifs de haute qualité, pensés pour les athlètes d’aujourd’hui et de demain. Nous croyons que la performance naît de la combinaison parfaite entre détermination, passion et équipements adaptés.
            Chez Bgrowth, nous accompagnons les sportifs dans chaque étape de leur parcours : de l’entraînement à la compétition, en passant par les moments de récupération. Notre vision est claire : offrir des solutions fiables, modernes et performantes pour soutenir les champions en devenir et révéler le potentiel de chacun.
            Avec nous, chaque effort devient une victoire, et chaque victoire une inspiration pour aller encore plus loin.
          </p>
          <p className="text-sm text-gray-500 [font-family:'Space_Grotesk',Helvetica]">
            Avec BGrowth, faisons de votre ambition une réalité.
          </p>
        </div>
      </div>
    </div>
  );
}