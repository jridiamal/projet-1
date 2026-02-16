"use client";
import styled, { keyframes } from "styled-components";
import Link from "next/link";
import { useContext, useRef, useState, useEffect } from "react";
import { CartContext } from "./CartContext";
import { AnimationContext } from "./AnimationContext";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";

// --- Animations ---
const shine = keyframes`
  0% { left: -75%; }
  100% { left: 125%; }
`;

// --- Styled Components ---
const Card = styled.div`
  background: #fff;
  border-radius: 20px;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
  position: relative;
  &:hover {
    transform: translateY(-10px);
    box-shadow: 0 20px 40px rgba(0,0,0,0.15);
  }
`;

const StockRibbon = styled.div`
  position: absolute;
  top: 14px;
  right: -26px;
  width: 180px;
  text-align: center;
  padding: 6px 0;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  color: #fff;
  z-index: 30;
  transform: rotate(45deg);
  background: linear-gradient(145deg, #ff3b3b, #c70039);
  box-shadow: 0 5px 15px rgba(0,0,0,0.3);
  overflow: hidden;
`;

const ShineEffect = styled.span`
  position: absolute;
  top: 0;
  left: -75%;
  width: 50%;
  height: 100%;
  background: linear-gradient(120deg, rgba(255,255,255,0.4), rgba(255,255,255,0), rgba(255,255,255,0.4));
  transform: skewX(-25deg);
  animation: ${shine} 2s infinite;
`;

const ImageBox = styled.div`
  position: relative;
  height: 220px;
  overflow: hidden;
  background: #f9f9f9;
  cursor: pointer;
`;

const AnimatedProductImg = styled(motion.img)`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
`;

const IconsOverlay = styled.div`
  position: absolute;
  top: 15px;
  left: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 25;
`;

const ActionButton = styled.button`
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: none;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
  &:hover {
    background: #000;
    color: #fff;
    transform: scale(1.1);
  }
  svg { width: 18px; height: 18px; fill: currentColor; }
  &.wished { color: #ff3b3b; }
`;

const Content = styled.div`
  padding: 15px;
  text-align: center;
`;

// --- NEW: Styled for Properties ---
const PropertyTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: center;
  margin-bottom: 8px;
`;

const Tag = styled.span`
  background: #f1f1f4;
  color: #555;
  font-size: 0.65rem;
  padding: 2px 8px;
  border-radius: 8px;
  font-weight: 600;
  text-transform: uppercase;
`;

const ColorWrapper = styled.div`
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 12px;
`;

const ColorCircle = styled.button`
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid ${({ active }) => (active ? "#000" : "#eee")};
  cursor: pointer;
  background-color: ${({ color }) => color};
  transition: all 0.2s ease;
  position: relative;
  ${({ isOutOfStock }) => isOutOfStock && `
    &::after {
      content: "";
      position: absolute;
      top: 50%; left: -10%; width: 120%; height: 2px;
      background: #ff3b3b; transform: translateY(-50%) rotate(-45deg);
    }
    opacity: 0.5;
  `}
`;

const Title = styled(Link)`
  display: block;
  font-size: 0.95rem;
  font-weight: 600;
  color: #222;
  text-decoration: none;
  margin-bottom: 6px;
  line-height: 1.3;
  &:hover { color: #007bff; }
`;

const Price = styled.div`
  font-size: 1.1rem;
  font-weight: 700;
  color: #000;
  span { font-size: 0.75rem; color: #d00; margin-left: 3px; }
`;

// --- Component ---
export default function ProductBox({ _id, title, price, images = [], properties = {}, outOfStock, wished = false }) {
  const { addProduct } = useContext(CartContext);
  const { triggerFlyAnimation } = useContext(AnimationContext);
  const { data: session, status } = useSession();
  const imageRef = useRef(null);

  const colorVariants = properties?.colorVariants || [];
  const hasColors = colorVariants.length > 0;

  const [selectedColor, setSelectedColor] = useState(null);
  const [currentImage, setCurrentImage] = useState(images[0]);
  const [hovered, setHovered] = useState(false);
  const [isWished, setIsWished] = useState(wished);

  useEffect(() => {
    if (status === "authenticated") {
      fetch('/api/wishlist')
        .then(res => res.json())
        .then(data => {
          const isCurrentlyInWishlist = data.some(item => item.product._id === _id);
          setIsWished(isCurrentlyInWishlist);
        }).catch(err => console.error(err));
    }
  }, [status, _id]);

  const currentVariant = selectedColor 
    ? colorVariants.find(v => v.color === selectedColor) 
    : colorVariants.find(v => v.imageUrl === currentImage);

  const isRupture = outOfStock || (selectedColor && currentVariant?.outOfStock);
  const canAddToCart = !isRupture;

  async function toggleWishlist(e) {
    e.preventDefault();
    if(status !== "authenticated"){ toast.error("Connectez-vous !"); return; }
    setIsWished(!isWished);
    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: _id })
    });
    window.dispatchEvent(new CustomEvent('wishlist-updated'));
  }

  function handleAddToCart(e) {
    e.preventDefault();
    if (!canAddToCart) { toast.error("Stock épuisé"); return; }
    if (imageRef.current) {
      const rect = imageRef.current.getBoundingClientRect();
      triggerFlyAnimation(imageRef.current, { left: rect.left, top: rect.top, width: rect.width, height: rect.height });
    }
    addProduct({ _id, title, price, colorId: currentVariant?._id || null, color: currentVariant?.color || null, image: currentImage });
    toast.success("Ajouté au panier");
  }

  return (
    <Card>
      {isRupture && <StockRibbon><ShineEffect />Rupture</StockRibbon>}
      <ImageBox onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <Link href={`/product/${_id}`}>
          <AnimatePresence mode="wait">
            <AnimatedProductImg key={currentImage} ref={imageRef} src={currentImage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />
          </AnimatePresence>
        </Link>
        <IconsOverlay>
          <ActionButton onClick={toggleWishlist} className={isWished ? "wished" : ""}>
            <svg viewBox="0 0 24 24"><path d="M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z"/></svg>
          </ActionButton>
          <ActionButton onClick={handleAddToCart} disabled={!canAddToCart} style={{ opacity: canAddToCart ? 1 : 0.4 }}>
            <svg viewBox="0 0 24 24"><path d="M17,18A2,2 0 0,1 19,20A2,2 0 0,1 17,22C15.89,22 15,21.1 15,20C15,18.89 15.89,18 17,18M1,2H4.27L5.21,4H20A1,1 0 0,1 21,5C21,5.17 20.95,5.34 20.88,5.5L17.3,11.97C16.96,12.58 16.3,13 15.55,13H8.1L7.2,14.63L7.17,14.75A0.25,0.25 0 0,0 7.42,15H19V17H7C5.89,17 5,16.1 5,15C5,14.65 5.09,14.32 5.24,14.04L6.6,11.59L3,4H1V2M7,18A2,2 0 0,1 9,20A2,2 0 0,1 7,22C5.89,22 5,21.1 5,20C5,18.89 5.89,18 7,18M16,11L18.78,6H6.14L8.5,11H16Z" /></svg>
          </ActionButton>
        </IconsOverlay>
      </ImageBox>

      <Content>
        {/* --- Properties Display --- */}
        <PropertyTags>
          {properties && Object.entries(properties).map(([key, val]) => (
            key !== 'colorVariants' && val && typeof val === 'string' && <Tag key={key}>{val}</Tag>
          ))}
        </PropertyTags>

        {hasColors && (
          <ColorWrapper>
            {colorVariants.map((v, i) => (
              <ColorCircle key={i} color={v.color} active={selectedColor === v.color} isOutOfStock={v.outOfStock} onClick={() => { setSelectedColor(v.color); if (v.imageUrl) setCurrentImage(v.imageUrl); }} />
            ))}
          </ColorWrapper>
        )}
        
        <Title href={`/product/${_id}`}>{title}</Title>
        <Price>{price} DT <span>(HT)</span></Price>
      </Content>
    </Card>
  );
}