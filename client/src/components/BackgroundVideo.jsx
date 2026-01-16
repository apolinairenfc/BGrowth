import React from "react";

const BackgroundVideo = () => {
  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Vidéo de fond */}
      <video
        className="absolute top-0 left-0 w-full h-full object-cover"
        autoPlay
        loop
        muted
        playsInline
      >
        <source src="./public/81251897-9885-4808-a853-0772e1b36ef9.mp4.mp4" type="video/mp4" />
        Votre navigateur ne supporte pas les vidéos HTML5.
      </video>

      {/* Contenu au-dessus de la vidéo */}
      <div className="relative z-10 flex items-center justify-center h-full text-white text-4xl font-bold">
        
      </div>

      {/* Optionnel : filtre foncé */}
      <div className="absolute top-0 left-0 w-full h-full bg-black/40 z-0"></div>
    </div>
  );
};

export default BackgroundVideo;
