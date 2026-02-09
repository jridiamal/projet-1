import styled, { keyframes } from "styled-components";
import Center from "@/components/Center";
import ProductsGrid from "@/components/ProductsGrid";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import axios from "axios";

// --- ANIMATIONS ---
const pulse = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
`;

// --- STYLED COMPONENTS ---
const Section = styled.section`
  padding: 40px 0;
  background: #fdfdfd;
  @media screen and (min-width: 768px) { padding: 50px 0 20px 0; }
  @media screen and (min-width: 1200px) { padding: 60px 0 30px 0; }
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
  flex-wrap: wrap;
`;

const Title = styled.h2`
  font-size: 1.4rem;
  margin: 0;
  font-weight: 800;
  color: #121212;
  @media screen and (min-width: 768px) { font-size: 1.8rem; }
`;

const Badge = styled.span`
  background: #e63946;
  color: white;
  font-size: 10px;
  padding: 3px 8px;
  border-radius: 12px;
  font-weight: bold;
  animation: ${pulse} 2s infinite;
`;

// --- SYSTÈME DE FILTRE AVEC SWIPE ---
const FilterContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  overflow: hidden;
  max-width: 100%;
  @media screen and (min-width: 768px) {
    max-width: 60%; /* Ajuste la largeur du menu de filtre */
  }
`;

const FilterWrapper = styled.div`
  display: flex;
  gap: 10px;
  overflow-x: auto;
  scroll-behavior: smooth;
  padding: 5px 0;
  scrollbar-width: none; /* Firefox */
  &::-webkit-scrollbar { display: none; } /* Chrome/Safari */
  -webkit-overflow-scrolling: touch;
`;

const FilterChip = styled.button`
  background: ${props => props.active ? '#1f387e' : 'white'};
  color: ${props => props.active ? 'white' : '#666'};
  border: 1px solid ${props => props.active ? '#1f387e' : '#ddd'};
  padding: 8px 18px;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  font-size: 14px;
  &:hover { 
    border-color: #1f387e; 
    transform: translateY(-1px); 
  }
`;

const ScrollArrow = styled.button`
  position: absolute;
  right: 0;
  z-index: 10;
  background: linear-gradient(to left, white 70%, transparent);
  border: none;
  height: 100%;
  width: 50px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 5px;
  cursor: pointer;
  color: #1f387e;
  opacity: 0;
  transition: opacity 0.3s ease;

  ${FilterContainer}:hover & {
    opacity: 1;
  }

  @media screen and (max-width: 768px) {
    display: none; /* On laisse le swipe tactile sur mobile */
  }
`;

const StyledButton = styled.button`
  background: #3d47ddff;
  color: white;
  border: none;
  padding: 14px 28px;
  border-radius: 50px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.4s;
  box-shadow: 0 4px 15px rgba(0, 47, 202, 0.4);
  &:hover { 
    background: #000;
    transform: translateY(-3px); 
    svg { transform: translateX(8px); }
  }
`;

const ButtonWrapper = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 30px;
`;

// --- COMPOSANT PRINCIPAL ---
export default function NewProducts({ products }) {
  const [categories, setCategories] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [displayProducts, setDisplayProducts] = useState(products);
  const filterWrapperRef = useRef(null);

  useEffect(() => {
    axios.get('/api/categories').then(res => setCategories(res.data));
  }, []);

  useEffect(() => {
    if (activeFilter === "all") {
      setDisplayProducts(products.slice(0, 8));
    } else {
      const filtered = products.filter(p => p.category === activeFilter);
      setDisplayProducts(filtered);
    }
  }, [activeFilter, products]);

  const scrollRight = () => {
    if (filterWrapperRef.current) {
      filterWrapperRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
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
            <FilterWrapper ref={filterWrapperRef}>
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

            {/* Affiche la flèche si plus de 4 catégories (environ) */}
            {categories.length > 3 && (
              <ScrollArrow onClick={scrollRight} title="Voir plus">
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </ScrollArrow>
            )}
          </FilterContainer>
        </HeaderRow>

        <ProductsGrid products={displayProducts} />

        <ButtonWrapper>
          <Link href="/products" passHref legacyBehavior>
            <StyledButton>
              Voir toute la librairie
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </StyledButton>
          </Link>
        </ButtonWrapper>
      </Center>
    </Section>
  );
}