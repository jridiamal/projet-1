import styled, { keyframes } from "styled-components";
import Center from "@/components/Center";
import ProductsGrid from "@/components/ProductsGrid";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import axios from "axios";

const pulse = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateX(10px); }
  to { opacity: 1; transform: translateX(0); }
`;

const fadeInLeft = keyframes`
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: translateX(0); }
`;

const Section = styled.section`
  padding: 40px 0;
  background: #fdfdfd;
  @media screen and (min-width: 768px) { padding: 60px 0 30px 0; }
`;

const HeaderRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 30px;
  border-bottom: 1px solid #eee;
  padding-bottom: 20px;
  @media screen and (min-width: 768px) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;

const TitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Title = styled.h2`
  font-size: 1.5rem;
  margin: 0;
  font-weight: 800;
  color: #121212;
  @media screen and (min-width: 768px) { font-size: 1.8rem; }
`;

const Badge = styled.span`
  background: #e63946;
  color: white;
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: bold;
  animation: ${pulse} 2s infinite;
`;

const FilterContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  @media screen and (min-width: 768px) { width: auto; max-width: 600px; }
`;

const FilterWrapper = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 5px;
  scroll-behavior: smooth;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  -webkit-overflow-scrolling: touch;
`;

const NavButton = styled.button`
  display: none; 
  @media screen and (min-width: 768px) {
    display: ${props => props.show ? 'flex' : 'none'};
    align-items: center;
    justify-content: center;
    background: white;
    border: 1px solid #eee;
    border-radius: 50%;
    min-width: 28px;
    height: 28px;
    cursor: pointer;
    z-index: 5;
    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    transition: all 0.2s ease;
    animation: ${props => props.direction === 'left' ? fadeInLeft : fadeIn} 0.3s ease;
    
    &:hover { 
      background: #1f387e; 
      color: white; 
      transform: scale(1.1);
      border-color: #1f387e;
    }
    
    svg { width: 14px; height: 14px; stroke-width: 3px; }
  }
`;

const FilterChip = styled.button`
  background: ${props => props.active ? '#1f387e' : 'white'};
  color: ${props => props.active ? 'white' : '#666'};
  border: 1px solid ${props => props.active ? '#1f387e' : '#ddd'};
  padding: 6px 16px;
  border-radius: 20px;
  cursor: pointer;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  flex-shrink: 0;
  &:hover { border-color: #1f387e; }
`;

const StyledButton = styled.button`
  background: #3d47dd;
  color: white;
  border: none;
  padding: 14px 40px;
  border-radius: 50px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s;
  box-shadow: 0 4px 15px rgba(61, 71, 221, 0.3);
  margin: 40px auto 0;
  &:hover { background: #000; transform: translateY(-2px); }
`;

export default function NewProducts({ products }) {
  const [categories, setCategories] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [displayProducts, setDisplayProducts] = useState(products);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);
  const filterWrapperRef = useRef(null);

  useEffect(() => {
    axios.get('/api/categories').then(res => setCategories(res.data));
  }, []);

  // Met à jour les produits affichés en fonction du filtre actif
  useEffect(() => {
    if (activeFilter === "all") {
      setDisplayProducts(products.slice(0, 8));
    } else {
      const filtered = products.filter(p => {
        // p.category peut être un objet { _id, name } ou directement l'ID (string)
        const catId = p.category?._id || p.category;
        return catId === activeFilter;
      });
      setDisplayProducts(filtered);
    }
  }, [activeFilter, products]);

  const updateArrows = () => {
    if (filterWrapperRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = filterWrapperRef.current;
      setShowLeft(scrollLeft > 10);
      setShowRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction) => {
    if (filterWrapperRef.current) {
      const offset = direction === 'left' ? -150 : 150;
      filterWrapperRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  // Initialise les flèches après le chargement des catégories
  useEffect(() => {
    updateArrows();
  }, [categories]);

  return (
    <Section>
      <Center>
        <HeaderRow>
          <TitleGroup>
            <Title>Nouveautés</Title>
            <Badge>New</Badge>
          </TitleGroup>

          <FilterContainer>
            <NavButton 
              direction="left" 
              show={showLeft} 
              onClick={() => scroll('left')}
              style={{ marginRight: '8px' }}
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M15 19l-7-7 7-7" />
              </svg>
            </NavButton>

            <FilterWrapper ref={filterWrapperRef} onScroll={updateArrows}>
              <FilterChip 
                active={activeFilter === "all"} 
                onClick={() => setActiveFilter("all")}
              >
                Tous
              </FilterChip>
              {categories.map(cat => (
                <FilterChip
                  key={cat._id}
                  active={activeFilter === cat._id}
                  onClick={() => setActiveFilter(cat._id)}
                >
                  {cat.name}
                </FilterChip>
              ))}
            </FilterWrapper>

            <NavButton 
              direction="right" 
              show={showRight} 
              onClick={() => scroll('right')}
              style={{ marginLeft: '8px' }}
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </NavButton>
          </FilterContainer>
        </HeaderRow>

        <ProductsGrid products={displayProducts} />

        <Link href="/products" passHref legacyBehavior>
          <StyledButton>
            Voir toute la librairie
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </StyledButton>
        </Link>
      </Center>
    </Section>
  );
}