"use client";
import styled, { keyframes } from "styled-components";
import Link from "next/link";
import { useContext, useRef, useState, useEffect } from "react";
import { CartContext } from "./CartContext";
import { AnimationContext } from "./AnimationContext";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";

// --- Styled Components (إبقاء التصميم الأصلي مع إضافة تحسين للـ Badges) ---
const Card = styled.div`
  background: #fff; border-radius: 20px; overflow: hidden;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  box-shadow: 0 10px 30px rgba(0,0,0,0.08); position: relative;
  &:hover { transform: translateY(-10px); box-shadow: 0 20px 40px rgba(0,0,0,0.15); }
`;

const PropertiesContainer = styled.div`
  display: flex; flex-wrap: wrap; gap: 5px;
  justify-content: center; margin-bottom: 10px; min-height: 20px;
`;

const PropertyBadge = styled.span`
  background: #f8f9fa; border: 1px solid #eee; padding: 4px 10px;
  border-radius: 12px; font-size: 0.75rem; color: #444;
  font-weight: 500; line-height: 1.2;
  span { color: #888; margin-right: 4px; font-weight: 400; }
`;

// ... (بقية الـ Styled Components اللي عندك: StockRibbon, ImageBox, etc.)

export default function ProductBox({ _id, title, price, images = [], properties, outOfStock, wished = false }) {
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

  // --- Logic العرض للخصائص ---
  const renderPropertyBadges = () => {
    if (!properties || typeof properties !== 'object') return null;
    
    // نستثني الـ colorVariants لأن لها عرض خاص بالدوائر
    const excludedKeys = ['colorVariants'];
    const entries = Object.entries(properties).filter(([key]) => !excludedKeys.includes(key));
    
    if (entries.length === 0) return null;

    return (
      <PropertiesContainer>
        {entries.map(([key, value]) => (
          <PropertyBadge key={key}>
            <span>{key}:</span>
            {Array.isArray(value) ? value.join(', ') : value}
          </PropertyBadge>
        ))}
      </PropertiesContainer>
    );
  };

  // ... (بقية الـ Functions: handleAddToCart, toggleWishlist, etc.)

  return (
    <Card>
      {/* عرض حالة المخزن */}
      {(outOfStock || (selectedColor && colorVariants.find(v => v.color === selectedColor)?.outOfStock)) && (
        <div style={{position:'absolute', top:'10px', right:'-30px', transform:'rotate(45deg)', background:'red', color:'white', width:'120px', textAlign:'center', zIndex:10}}>Rupture</div>
      )}

      <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <Link href={`/product/${_id}`}>
          <img ref={imageRef} src={currentImage} alt={title} style={{width:'100%', height:'200px', objectFit:'contain'}} />
        </Link>
      </div>

      <div style={{padding: '15px', textAlign: 'center'}}>
        {/* عرض دوائر الألوان */}
        {hasColors && (
          <div style={{display:'flex', justifyContent:'center', gap:'5px', marginBottom:'10px'}}>
            {colorVariants.map((v, i) => (
              <button 
                key={i} 
                onClick={() => {setSelectedColor(v.color); if(v.imageUrl) setCurrentImage(v.imageUrl);}}
                style={{width:'15px', height:'15px', borderRadius:'50%', background: v.color, border: selectedColor === v.color ? '2px solid black' : '1px solid #ccc'}}
              />
            ))}
          </div>
        )}

        <Link href={`/product/${_id}`} style={{textDecoration:'none', color:'#333', fontWeight:'bold'}}>{title}</Link>
        
        {/* هوني يتم استدعاء الخصائص اللي كانت مخفية */}
        <div style={{marginTop: '10px'}}>
            {renderPropertyBadges()}
        </div>

        <div style={{fontSize:'1.2rem', fontWeight:'bold', marginTop:'5px'}}>{price} DT</div>
        
        <button 
          onClick={(e) => { e.preventDefault(); addProduct({_id, title, price, image:currentImage}); toast.success("Ajouté !"); }}
          style={{background:'#000', color:'#fff', border:'none', padding:'8px 15px', borderRadius:'5px', cursor:'pointer', marginTop:'10px'}}
        >
          Ajouter au panier
        </button>
      </div>
    </Card>
  );
}