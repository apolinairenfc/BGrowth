import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { productsAPI, cartAPI, isAuthenticated, favoritesAPI } from "../services/api";
import { showToast } from "../utils/toast";
import { Heart } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  useEffect(() => {
    if (!product) return;
    const variants = product.variants || [];
    if (!variants.length) return;
    const selected = variants.find((variant) => String(variant.id) === String(selectedVariantId));
    const stock = selected?.stock_quantity ?? 0;
    if (stock > 0 && quantity > stock) {
      setQuantity(stock);
    }
    if (selected && quantity < 1) {
      setQuantity(1);
    }
  }, [selectedVariantId, product]);

    const fetchProduct = async () => {
    try {
      setLoading(true);
      const data = await productsAPI.getById(id);
      setProduct(data);
      setIsFavorite(favoritesAPI.isFavorite(data.id));
      setSelectedVariantId("");
      setQuantity(1);
    } catch (err) {
      setError("Produit non trouvé");
      console.error("Erreur lors du chargement du produit:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    try {
      const variants = product?.variants || [];
      const hasVariants = variants.length > 0;
      const selectedVariant = variants.find((variant) => String(variant.id) === String(selectedVariantId)) || null;

      if (hasVariants && !selectedVariant) {
        const label = variants[0]?.type === "size" ? "une taille" : "un goût";
        showToast(`Choisissez ${label} avant d'ajouter au panier.`, "info");
        return;
      }

      await cartAPI.addItem(product.id, quantity, selectedVariant);
      
      if (!isAuthenticated()) {
        showToast("Produit ajouté au panier. Connectez-vous pour finaliser.", "info");
      } else {
        showToast("Produit ajouté au panier.", "success");
      }
      
      // Déclencher l'événement pour mettre à jour le compteur
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
      showToast("Erreur lors de l'ajout au panier.", "error");
      console.error(err);
    }
  };


  const handleToggleFavorite = () => {
    if (!product) return;
    const updated = favoritesAPI.toggle({
      id: product.id,
      name: product.name,
      image_url: product.image_url,
      price: product.price
    });
    const nowFavorite = updated.some((item) => item.id === product.id);
    setIsFavorite(nowFavorite);
    showToast(
      nowFavorite ? "Ajouté aux favoris." : "Retiré des favoris.",
      nowFavorite ? "success" : "info"
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du produit...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">{error}</p>
          <button
            onClick={() => navigate('/products')}
            className="bg-indigo-600 text-white px-6 py-2 rounded-xl hover:bg-indigo-700 transition"
          >
            Retour aux produits
          </button>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const variants = product.variants || [];
  const hasVariants = variants.length > 0;
  const variantType = variants[0]?.type || null;
  const variantLabel = variantType === "size" ? "Taille" : "Goût";
  const selectedVariant = variants.find((variant) => String(variant.id) === String(selectedVariantId)) || null;
  const availableStock = hasVariants
    ? (selectedVariant ? selectedVariant.stock_quantity : null)
    : product.stock_quantity;
  const displayPrice = selectedVariant?.price ?? product.price;

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Produit principal */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
          <div className="flex flex-col lg:flex-row">
            {/* Image */}
            <div className="lg:w-1/2">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-96 lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-96 lg:h-full bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-500">Pas d'image</span>
                </div>
              )}
            </div>

            {/* Infos produit */}
            <div className="lg:w-1/2 p-8">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">{product.name}</h1>
                  {product.category && (
                    <span className="inline-block bg-indigo-100 text-indigo-800 text-sm px-3 py-1 rounded-full">
                      {product.category.name}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleToggleFavorite}
                    className={`p-2 rounded-full border transition ${
                      isFavorite ? 'border-red-200 text-red-500' : 'border-gray-200 text-gray-600 hover:text-gray-800'
                    }`}
                    title={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                  >
                    <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
                  </button>
                </div>
              </div>

              <p className="text-gray-600 mb-6 leading-relaxed">{product.description}</p>

              <div className="flex items-center justify-between mb-6">
                <p className="text-3xl font-bold text-indigo-600">{Number(displayPrice).toFixed(2)} €</p>
                
                <div className="flex items-center space-x-2">
                  {product.is_on_sale && (
                    <span className="bg-red-600 text-white text-sm px-3 py-1 rounded-full">Promo</span>
                  )}
                </div>
              </div>

              {/* Stock et quantité */}
              <div className="mb-6">
                {hasVariants && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">{variantLabel}</p>
                    <div className="flex flex-wrap gap-2">
                      {variants.map((variant) => {
                        const isSelected = String(variant.id) === String(selectedVariantId);
                        const outOfStock = variant.stock_quantity <= 0;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => setSelectedVariantId(String(variant.id))}
                            disabled={outOfStock}
                            className={`px-4 py-2 rounded-full border text-sm font-medium transition ${
                              isSelected
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-gray-200 text-gray-700 hover:border-indigo-400'
                            } ${outOfStock ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            {variant.value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {( !hasVariants || selectedVariant ) && (
                  <p
                    className={`text-sm mb-3 ${
                      (availableStock ?? 0) > 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {(availableStock ?? 0) > 0
                      ? (availableStock ?? 0) <= 10
                        ? `Plus que ${availableStock} en stock, dépêchez-vous`
                        : 'En stock'
                      : 'Rupture de stock'}
                  </p>
                )}

                {(availableStock ?? 0) > 0 && (
                  <div className="flex items-center space-x-4">
                    <label className="text-gray-700 font-medium">Quantité :</label>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={hasVariants && !selectedVariant}
                        className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="w-12 text-center font-medium">{quantity}</span>
                      <button
                        onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                        disabled={hasVariants && !selectedVariant}
                        className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Boutons d'action */}
              <div className="flex space-x-4">
                <button
                  onClick={handleAddToCart}
                  disabled={(availableStock ?? 0) === 0 || (hasVariants && !selectedVariant)}
                  className="flex-1 bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                >
                  {hasVariants && !selectedVariant
                    ? 'Ajouter au panier'
                    : (availableStock ?? 0) === 0
                      ? 'Rupture de stock'
                      : 'Ajouter au panier'}
                </button>
                
                <button
                  onClick={() => navigate('/products')}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition font-medium"
                >
                  Retour
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
