import styled, { keyframes } from "styled-components";
import Center from "@/components/Center";
import ProductsGrid from "@/components/ProductsGrid";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import axios from "axios";

// --- ANIMATIONS ---
const pulse = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
`;

// --- STYLED COMPONENTS RESPONSIVES ---
const Section = styled.section`
  padding: 30px 0;
  background: #fdfdfd;
  @media screen and (min-width: 768px) { padding: 60px 0; }
`;

const HeaderRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 25px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 15px;

  @media screen and (min-width: 1024px) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 40px;
  }
`;

const TitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
`;

const Title = styled.h2`
  font-size: 1.25rem;
  margin: 0;
  font-weight: 800;
  color: #121212;
  white-space: nowrap;
  @media screen and (min-width: 768px) { font-size: 1.8rem; }
`;

const Badge = styled.span`
  background: #e63946;
  color: white;
  font-size: 9px;
  padding: 2px 8px;
  border-radius: 10px;
  text-transform: uppercase;
  animation: ${pulse} 2s infinite;
  @media screen and (min-width: 768px) { font-size: 11px; }
`;

// --- CONTENEUR DE FILTRE RESPONSIF ---
const FilterContainer = styled.div`
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  
  /* Sur Laptop, on limite la largeur pour ne pas étirer le menu */
  @media screen and (min-width: 1024px) {
    max-width: 600px;
  }
`;

const FilterWrapper = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scroll-behavior: smooth;
  padding: 5px 0;
  width: 100%;
  
  /* Masquer la scrollbar */
  scrollbar-width: none; 
  &::-webkit-scrollbar { display: none; }
  -webkit-overflow-scrolling: touch;

  @media screen and (min-width: 768px) { gap: 12px; }
`;

const FilterChip = styled.button`
  background: ${props => props.active ? '#1f387e' : '#fff'};
  color: ${props => props.active ? '#fff' : '#555'};
  border: 1px solid ${props => props.active ? '#1f387e' : '#e0e0e0'};
  padding: 8px 16px;
  border-radius: 30px;
  cursor: pointer;
  white-space: nowrap;
  font-size: 0.85rem;
  font-weight: 600;
  transition: all 0.2s ease;
  flex-shrink: 0; /* Important pour éviter l'écrasement */

  &:hover {
    border-color: #1f387e;
    color: ${props => props.active ? '#fff' : '#1f387e'};
  }

  @media screen and (min-width: 768px) {
    padding: 10px 22px;
    font-size: 0.95rem;
  }
`;

const ArrowButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 5;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  opacity: ${props => props.show ? '1' : '0'};
  pointer-events: ${props => props.show ? 'auto' : 'none'};
  transition: opacity 0.3s;

  &.left { left: -10px; }
  &.right { right: -10px; }

  &:hover {
    background: #1f387e;
    color: white;
  }

  /* Sur mobile, on cache souvent les flèches car le swipe au doigt est naturel */
  @media screen and (max-width: 640px) {
    display: none;
  }
`;

const FooterAction = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 40px;
  padding: 0 20px;
`;

const PrimaryButton = styled.button`
  background: #3d47dd;
  color: white;
  border: none;
  padding: 14px 30px;
  border-radius: 50px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%; /* Full width sur mobile */
  justify-content: center;
  transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  @media screen and (min-width: 640px) {
    width: auto;
    padding: 16px 45px;
  }

  &:hover {
    background: #000;
    transform: translateY(-3px);
    box-shadow: 0 10px 20px rgba(0,0,0,0.1);
  }
`;

// --- COMPOSANT ---
export default function NewProducts({ products }) {
  const [categories, setCategories] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [displayProducts, setDisplayProducts] = useState(products);
  const [scrollInfo, setScrollInfo] = useState({ canLeft: false, canRight: true });
  const scrollRef = useRef(null);

  useEffect(() => {
    axios.get('/api/categories').then(res => setCategories(res.data));
  }, []);

  useEffect(() => {
    if (activeFilter === "all") {
      setDisplayProducts(products.slice(0, 8));
    } else {
      setDisplayProducts(products.filter(p => p.category === activeFilter));
    }
  }, [activeFilter, products]);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setScrollInfo({
        canLeft: scrollLeft > 10,
        canRight: scrollLeft < scrollWidth - clientWidth - 10
      });
    }
  };

  const scroll = (direction) => {
    if (scrollRef.current) {
      const dist = direction === 'left' ? -250 : 250;
      scrollRef.current.scrollBy({ left: dist, behavior: 'smooth' });
    }
  };

  const handleSelect = (id, e) => {
    setActiveFilter(id);
    // Centrage automatique du bouton cliqué
    e.target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  return (
    <Section>
      <Center>
        <HeaderRow>
          <TitleGroup>
            <Title>Nouveautés</Title>
            <Badge>New</Badge>
          </TitleGroup>
          
          <FilterContainer>
            <ArrowButton className="left" show={scrollInfo.canLeft} onClick={() => scroll('left')}>
              <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
            </ArrowButton>

            <FilterWrapper ref={scrollRef} onScroll={checkScroll}>
              <FilterChip active={activeFilter === "all"} onClick={(e) => handleSelect("all", e)}>
                Tous les produits
              </FilterChip>
              {categories.map(cat => (
                <FilterChip 
                  key={cat._id} 
                  active={activeFilter === cat._id} 
                  onClick={(e) => handleSelect(cat._id, e)}
                >
                  {cat.name}
                </FilterChip>
              ))}
            </FilterWrapper>

            <ArrowButton className="right" show={scrollInfo.canRight} onClick={() => scroll('right')}>
              <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
            </ArrowButton>
          </FilterContainer>
        </HeaderRow>

        <ProductsGrid products={displayProducts} />

        <FooterAction>
          <Link href="/products" passHref legacyBehavior>
            <PrimaryButton>
              Voir toute la librairie
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </PrimaryButton>
          </Link>
        </FooterAction>
      </Center>
    </Section>
  );
}