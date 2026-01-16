import { FacebookIcon, InstagramIcon, TwitterIcon } from "lucide-react";
import React from "react";
import { Button } from "../../../../components/ui/button";
import { Link } from "react-router-dom";

export const SupplementsSection = () => {
  const helpLinks = ["Livraison", "Retours", "Paiement", "FAQ"];

  const socialIcons = [
    { icon: <InstagramIcon size={18} />, label: "Instagram" },
    { icon: <TwitterIcon size={18} />, label: "Twitter" },
    { icon: <FacebookIcon size={18} />, label: "Facebook" },
  ];

  return (
    <footer className="flex justify-center w-full">
      <div className="flex flex-col max-w-[960px] w-full px-4 sm:px-6">
        <div className="flex flex-col gap-8 py-12 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center sm:text-left">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <img src="/logo.png" alt="BGrowth" className="h-6 w-auto" />
                <span className="text-lg font-semibold text-gray-800">BGrowth</span>
              </div>
              <p className="text-sm text-[#6d777c] leading-6">
                Boutique de démonstration dédiée au fitness. Explorez les produits,
                testez les fonctionnalités et découvrez l’expérience.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <p className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                Aide
              </p>
              <div className="flex flex-col gap-2">
                {helpLinks.map((label) => (
                  <Button
                    key={label}
                    variant="ghost"
                    className="p-0 h-auto justify-center sm:justify-start"
                  >
                    <span className="text-sm text-[#6d777c] hover:text-gray-800 transition">
                      {label}
                    </span>
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <p className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                Contact
              </p>
              <div className="flex flex-col gap-2 text-sm text-[#6d777c]">
                <a
                  href="mailto:contact@bgrowth"
                  className="hover:text-gray-800 transition"
                >
                  contact@bgrowth
                </a>
                <span>Paris, France</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-4">
            {socialIcons.map((social, index) => (
              <Button
                key={index}
                size="icon"
                variant="ghost"
                className="rounded-full h-8 w-8 text-[#6d777c] hover:text-gray-800"
                aria-label={social.label}
              >
                {social.icon}
              </Button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-[#6d777c]">
            <p className="[font-family:'Space_Grotesk',Helvetica]">
              © 2026 BGrowth
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="hover:text-gray-800 transition">CGV</span>
              <span className="hover:text-gray-800 transition">Confidentialité</span>
              <span className="hover:text-gray-800 transition">Mentions légales</span>
              <Link
                to="/admin/login"
                className="hover:text-gray-800 transition"
              >
                Accès administrateur
              </Link>
            </div>
          </div>
          <div className="text-center text-xs text-[#6d777c]">
            Codé par Apolinaire Nya Frot-Coutaz ·{" "}
            <a
              href="https://apolinaire-devweb.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gray-800 transition"
            >
              apolinaire-devweb.fr
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
