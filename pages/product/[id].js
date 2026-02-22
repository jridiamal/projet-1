"use client";
import Header from "@/components/Header";
import Center from "@/components/Center";
import styled from "styled-components";
import { mongooseConnect } from "@/lib/mongoose";
import { Product } from "@/models/Product";
import { useState, useContext, useEffect, useRef } from "react";
import { CartContext } from "@/components/CartContext";
import { AnimationContext } from "@/components/AnimationContext";
import { motion, AnimatePresence } from "framer-motion";
import ProductBox from "@/components/ProductBox";
import { toast } from "react-toastify";

// Colors & Constants
const accent = "#5542F6";
const secondary = "#222";

const Page = styled.div`
  background-color: #fafafb;
  margin-top: 70px;
  padding: 20px 0 100px;
  min-height: 100vh;
`;

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
  @media (min-width: 900px) {
    grid-template-columns: 1.2fr 0.8fr;
    align-items: start;
  }
`;

// Image Section - Sticky on Scroll
const ImageSection = styled.div`
  position: relative;
  @media (min-width: 900px) {
    position: sticky;
    top: 100px;
  }
`;

const MainImgWrapper = styled(motion.div)`
  background: white;
  border-radius: 24px;
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.04);
  overflow: hidden;
  border: 1px solid #eee;

  img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
`;

const ThumbnailsRow = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 20px;
  flex-wrap: wrap;
`;

const Thumb = styled.div`
  width: 75px;
  height: 75px;
  padding: 5px;
  background: white;
  border: 2px solid ${props => props.active ? accent : '#eee'};
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  opacity: ${props => props.out ? 0.4 : 1};
  
  &:hover {
    border-color: ${accent};
    transform: translateY(-2px);
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

// Info Section
const InfoSection = styled.div`
  display: flex;
  flex-direction: column;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: ${secondary};
  margin-bottom: 10px;
`;

const PriceTag = styled.div`
  font-size: 1.75rem;
  font-weight: 800;
  color: ${accent};
  margin: 15px 0;
  display: flex;
  align-items: baseline;
  gap: 8px;

  span {
    font-size: 0.9rem;
    color: #888;
    font-weight: 400;
  }
`;

const Badge = styled.span`
  background: ${props => props.out ? '#ffebee' : '#e8f5e9'};
  color: ${props => props.out ? '#d32f2f' : '#2e7d32'};
  padding: 6px 14px;
  border-radius: 50px;
  font-size: 0.85rem;
  font-weight: 600;
  width: fit-content;
  margin-bottom: 20px;
`;

const ActionCard = styled.div`
  background: white;
  padding: 25px;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.03);
  border: 1px solid #f0f0f0;
  margin-top: 20px;
`;

const QuantityPicker = styled.div`
  display: flex;
  align-items: center;
  background: #f1f1f4;
  width: fit-content;
  padding: 5px;
  border-radius: 12px;
  margin-bottom: 20px;

  button {
    width: 35px;
    height: 35px;
    border: none;
    background: white;
    border-radius: 8px;
    cursor: pointer;
    font-weight: bold;
    box-shadow: 0 2px 5px rgba(0,0,0,0.05);
    &:disabled { opacity: 0.5; }
  }

  span {
    padding: 0 20px;
    font-weight: 600;
  }
`;

const PrimaryButton = styled(motion.button)`
  width: 100%;
  padding: 18px;
  border: none;
  border-radius: 16px;
  background: ${accent};
  color: white;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 10px 20px rgba(85, 66, 246, 0.2);

  &:disabled {
    background: #ccc;
    box-shadow: none;
    cursor: not-allowed;
  }
`;

const RecommendationSection = styled.div`
  margin-top: 80px;
  
  h2 {
    font-size: 1.5rem;
    margin-bottom: 30px;
    position: relative;
    &:after {
      content: '';
      display: block;
      width: 50px;
      height: 4px;
      background: ${accent};
      margin-top: 8px;
      border-radius: 2px;
    }
  }
`;

const RecoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  @media (min-width: 768px) { grid-template-columns: repeat(3, 1fr); }
  @media (min-width: 1100px) { grid-template-columns: repeat(5, 1fr); }
`;

export default function ProductPage({ product, recommended }) {
  const { addProduct } = useContext(CartContext);
  const { triggerFlyAnimation } = useContext(AnimationContext);
  const imgRef = useRef(null);

  const colorVariants = product?.properties?.colorVariants || [];
  const [selectedColor, setSelectedColor] = useState(null);
  const [currentImage, setCurrentImage] = useState(product.images?.[0]);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSelectedColor(null);
    setCurrentImage(product.images?.[0]);
    setQty(1);
  }, [product._id]);

  const currentVariant = selectedColor 
    ? colorVariants.find(v => v.color === selectedColor) 
    : colorVariants.find(v => v.imageUrl === currentImage);

  const isProductOutOfStock = product.stock === 0 || product.outOfStock;
  const isCurrentVariantOutOfStock = currentVariant?.outOfStock;
  const isRupture = isProductOutOfStock || (selectedColor && isCurrentVariantOutOfStock);
  const canAddToCart = !isProductOutOfStock && (!selectedColor || !isCurrentVariantOutOfStock);

  function handleAddToCart() {
    if (!canAddToCart) return;

    if (imgRef.current) {
      triggerFlyAnimation(imgRef.current, imgRef.current.getBoundingClientRect());
    }

    for (let i = 0; i < qty; i++) {
      addProduct({
        _id: product._id,
        title: product.title,
        price: product.price,
        image: currentVariant?.imageUrl || currentImage,
        color: currentVariant?.color || null,
        colorId: currentVariant?._id || null,
      });
    }
    toast.success("Produit ajouté au panier !");
  }

  return (
    <Page>
      <Header />
      <Center>
        <ProductGrid>
          {/* Image Gallery */}
          <ImageSection>
            <AnimatePresence mode="wait">
              <MainImgWrapper
                key={currentImage}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                ref={imgRef}
              >
                <img src={currentImage} alt={product.title} />
              </MainImgWrapper>
            </AnimatePresence>
            
            <ThumbnailsRow>
              {product.images.map((img, i) => {
                const variant = colorVariants.find(v => v.imageUrl === img);
                return (
                  <Thumb 
                    key={i} 
                    active={currentImage === img}
                    out={variant?.outOfStock}
                    onClick={() => {
                        setCurrentImage(img);
                        if(variant) setSelectedColor(variant.color);
                    }}
                  >
                    <img src={img} alt="thumb" />
                  </Thumb>
                );
              })}
            </ThumbnailsRow>
          </ImageSection>

          {/* Details Section */}
          <InfoSection>
            <Badge out={isRupture}>
              {isRupture ? "⚠️ Rupture de stock" : "✓ En Stock"}
            </Badge>
            <Title>{product.title}</Title>
            <PriceTag>
              {product.price.toFixed(2)} DT <span>(HT)</span>
            </PriceTag>
            
            <p style={{ color: '#666', lineHeight: '1.6', fontSize: '1rem' }}>
              {product.description}
            </p>

            <ActionCard>
              {colorVariants.length > 0 && (
                <div style={{marginBottom: '20px'}}>
                  <p style={{fontWeight: '600', marginBottom: '10px', fontSize: '0.9rem'}}>Couleurs disponibles:</p>
                  <div style={{display: 'flex', gap: '10px'}}>
                    {colorVariants.map((v, i) => (
                      <button
                        key={i}
                        onClick={() => {
                            if(!v.outOfStock) {
                                setSelectedColor(v.color);
                                if(v.imageUrl) setCurrentImage(v.imageUrl);
                            } else {
                                toast.error("Couleur épuisée");
                            }
                        }}
                        style={{
                          width: '32px', height: '32px', borderRadius: '50%',
                          backgroundColor: v.color, border: selectedColor === v.color ? '3px solid #5542F6' : '2px solid #ddd',
                          cursor: v.outOfStock ? 'not-allowed' : 'pointer',
                          opacity: v.outOfStock ? 0.3 : 1,
                          position: 'relative'
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              <p style={{fontSize: '0.9rem', marginBottom: '10px'}}>Quantité:</p>
              <QuantityPicker>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1}>-</button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => q + 1)}>+</button>
              </QuantityPicker>

              <PrimaryButton
                whileHover={canAddToCart ? { scale: 1.02, y: -2 } : {}}
                whileTap={canAddToCart ? { scale: 0.98 } : {}}
                disabled={!canAddToCart}
                onClick={handleAddToCart}
              >
                {isRupture ? "Rupture de stock" : "Ajouter au Panier"}
              </PrimaryButton>
            </ActionCard>
          </InfoSection>
        </ProductGrid>

        <RecommendationSection>
          <h2>Produits recommandés</h2>
          <RecoGrid>
            {recommended.map(p => (
              <ProductBox key={p._id} {...p} />
            ))}
          </RecoGrid>
        </RecommendationSection>
      </Center>
    </Page>
  );
}


export async function getServerSideProps({ query }) {
  await mongooseConnect();
  const product = await Product.findById(query.id).lean();
  const recommended = await Product.aggregate([
    { $match: { _id: { $ne: product._id }, category: product.category } },
    { $sample: { size: 6 } }
  ]);
  return {
    props: {
      product: JSON.parse(JSON.stringify(product)),
      recommended: JSON.parse(JSON.stringify(recommended)),
    },
  };
}