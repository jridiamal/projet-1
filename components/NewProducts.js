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

const Section = styled.section`
  padding: 40px 0;
  background: #fdfdfd;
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
  gap: 10px;
`;

const Title = styled.h2`
  font-size: 1.5rem;
  margin: 0;
  font-weight: 800;
  color: #121212;
`;

const Badge = styled.span`
  background: #e63946;
  color: white;
  font-size: 10px;
  padding: 3px 8px;
  border-radius: 12px;
  animation: ${pulse} 2s infinite;
`;

// --- SYSTÈME DE FILTRE ULTRA-FLUIDE ---
const FilterContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  @media screen and (min-width: 768px) {
    max-width: 500px;
  }
`;

const FilterWrapper = styled.div`
  display: flex;
  gap: 10px;
  overflow-x: auto;
  scroll-behavior: smooth;
  padding: 10px 0;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  -webkit-overflow-scrolling: touch;
`;

const FilterChip = styled.button`
  background: ${props => props.active ? '#1f387e' : 'white'};
  color: ${props => props.active ? 'white' : '#666'};
  border: 1px solid ${props => props.active ? '#1f387e' : '#ddd'};
  padding: 8px 20px;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  font-weight: 500;
  
  &:hover {
    border-color: #1f387e;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  }
`;

const ArrowButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 35px;
  height: 35px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
  opacity: ${props => props.show ? '1' : '0'};
  pointer-events: ${props => props.show ? 'auto' : 'none'};

  &:hover {
    background: #1f387e;
    color: white;
    border-color: #1f387e;
  }

  &.left { left: -5px; }
  &.right { right: -5px; }
`;

const StyledButton = styled.button`
  background: #3d47dd;
  color: white;
  border: none;
  padding: 15px 35px;
  border-radius: 50px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: 0.3s;
  &:hover { background: #000; transform: translateY(-2px); }
`;

export default function NewProducts({ products }) {
  const [categories, setCategories] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [displayProducts, setDisplayProducts] = useState(products);
  const [scrollPosition, setScrollPosition] = useState({ left: false, right: true });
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

  // Gérer la visibilité des flèches selon le scroll
  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setScrollPosition({
        left: scrollLeft > 10,
        right: scrollLeft < scrollWidth - clientWidth - 10
      });
    }
  };

  const sideScroll = (direction) => {
    if (scrollRef.current) {
      const offset = direction === 'left' ? -200 : 200;
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  // Centrer la catégorie sélectionnée
  const handleCategoryClick = (id, e) => {
    setActiveFilter(id);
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
            <ArrowButton 
              className="left" 
              show={scrollPosition.left} 
              onClick={() => sideScroll('left')}
            >
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
            </ArrowButton>

            <FilterWrapper ref={scrollRef} onScroll={handleScroll}>
              <FilterChip 
                active={activeFilter === "all"} 
                onClick={(e) => handleCategoryClick("all", e)}
              >
                Tous
              </FilterChip>
              {categories.map(cat => (
                <FilterChip 
                  key={cat._id} 
                  active={activeFilter === cat._id} 
                  onClick={(e) => handleCategoryClick(cat._id, e)}
                >
                  {cat.name}
                </FilterChip>
              ))}
            </FilterWrapper>

            <ArrowButton 
              className="right" 
              show={scrollPosition.right} 
              onClick={() => sideScroll('right')}
            >
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </ArrowButton>
          </FilterContainer>
        </HeaderRow>

        <ProductsGrid products={displayProducts} />

        <div style={{display:'flex', justifyContent:'center', marginTop:'40px'}}>
          <Link href="/products" passHref legacyBehavior>
            <StyledButton>
              Voir toute la librairie
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </StyledButton>
          </Link>
        </div>
      </Center>
    </Section>
  );
}