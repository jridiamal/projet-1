import styled, { keyframes } from "styled-components";
import Center from "@/components/Center";
import ProductsGrid from "@/components/ProductsGrid";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import axios from "axios";

// Animation du badge
const pulse = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
`;

const Section = styled.section`
  padding: 40px 0;
  background: #fdfdfd;

  @media screen and (min-width: 768px) {
    padding: 50px 0 20px 0;
  }

  @media screen and (min-width: 1200px) {
    padding: 60px 0 30px 0;
  }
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
    align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 40px;
  }
`;

const TitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`;

const Badge = styled.span`
  background: #e63946;
  color: white;
  font-size: 10px;
  padding: 3px 8px;
  border-radius: 12px;
  font-weight: bold;
  animation: ${pulse} 2s infinite;
  
  @media screen and (min-width: 375px) {
    font-size: 11px;
  }
  
  @media screen and (min-width: 768px) {
    font-size: 12px;
    padding: 4px 10px;
  }
`;

const FilterChip = styled.button`
  background: ${props => props.active ? '#1f387e' : 'white'};
  color: ${props => props.active ? 'white' : '#666'};
  border: 1px solid ${props => props.active ? '#1f387e' : '#ddd'};
  padding: 8px 16px;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  font-size: 14px;
  flex-shrink: 0;
  user-select: none;
  
  &:hover { 
    border-color: #1f387e; 
    transform: translateY(-1px); 
  }
  
  @media screen and (min-width: 768px) {
    padding: 8px 20px;
    font-size: 15px;
  }
`;

const FilterWrapper = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 10px 5px;
  margin: 0 -5px;
  scrollbar-width: none;
  scroll-behavior: smooth;
  cursor: grab;
  
  &::-webkit-scrollbar { 
    display: none; 
  }
  
  -webkit-overflow-scrolling: touch;
  
  &.dragging {
    cursor: grabbing;
    user-select: none;
    scroll-behavior: auto;
  }
  
  @media screen and (min-width: 768px) {
    gap: 10px;
    margin: 0;
    padding: 0;
    overflow-x: visible;
    flex-wrap: wrap;
    justify-content: flex-end;
    cursor: default;
  }
`;

const Title = styled.h2`
  font-size: 1.4rem;
  margin: 0;
  font-weight: 800;
  color: #121212;
  line-height: 1.2;

  @media screen and (min-width: 375px) {
    font-size: 1.5rem;
  }

  @media screen and (min-width: 768px) {
    font-size: 1.8rem;
  }

  @media screen and (min-width: 1024px) {
    font-size: 2rem;
  }
`;

const StyledButton = styled.button`
  background: #3d47ddff;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 50px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.4s;
  box-shadow: 0 4px 15px rgba(0, 47, 202, 0.4);
  width: 100%;
  justify-content: center;
  font-size: 15px;

  @media screen and (min-width: 375px) {
    width: fit-content;
    padding: 14px 28px;
  }

  @media screen and (min-width: 768px) {
    padding: 16px 45px;
    font-size: 16px;
    gap: 15px;
  }

  &:hover { 
    background: #000;
    transform: translateY(-3px); 
    svg { transform: translateX(8px); }
  }
  
  svg { 
    transition: transform 0.3s ease;
    width: 18px;
    height: 18px;
    
    @media screen and (min-width: 768px) {
      width: 20px;
      height: 20px;
    }
  }
`;

const ButtonWrapper = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 30px;
  width: 100%;
  
  @media screen and (min-width: 768px) {
    margin-top: 40px;
  }
`;

export default function NewProducts({ products }) {
  const [categories, setCategories] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [displayProducts, setDisplayProducts] = useState(products);
  const filterWrapperRef = useRef(null);
  const filterChipsRef = useRef({});
  
  // Variables pour le swipe
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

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

    // Scroll vers le filtre actif sur mobile
    if (window.innerWidth < 768) {
      const activeChip = filterChipsRef.current[activeFilter];
      if (activeChip && filterWrapperRef.current) {
        setTimeout(() => {
          const chipRect = activeChip.getBoundingClientRect();
          const wrapperRect = filterWrapperRef.current.getBoundingClientRect();
          
          const isFullyVisible = 
            chipRect.left >= wrapperRect.left && 
            chipRect.right <= wrapperRect.right;
          
          if (!isFullyVisible) {
            activeChip.scrollIntoView({
              behavior: 'smooth',
              inline: 'center',
              block: 'nearest'
            });
          }
        }, 50);
      }
    }
  }, [activeFilter, products]);

  const handleFilterClick = (filterId) => {
    setActiveFilter(filterId);
  };

  // Fonctions pour le swipe/drag
  const handleMouseDown = (e) => {
    if (window.innerWidth >= 768) return; // Seulement sur mobile
    
    isDragging.current = true;
    startX.current = e.pageX - filterWrapperRef.current.offsetLeft;
    scrollLeft.current = filterWrapperRef.current.scrollLeft;
    filterWrapperRef.current.classList.add('dragging');
    
    // Empêcher la sélection de texte pendant le drag
    e.preventDefault();
  };

  const handleMouseLeave = () => {
    isDragging.current = false;
    filterWrapperRef.current?.classList.remove('dragging');
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    filterWrapperRef.current?.classList.remove('dragging');
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current || window.innerWidth >= 768) return;
    
    e.preventDefault();
    const x = e.pageX - filterWrapperRef.current.offsetLeft;
    const walk = (x - startX.current) * 2; // Vitesse du scroll
    filterWrapperRef.current.scrollLeft = scrollLeft.current - walk;
  };

  // Touch events pour mobile
  const handleTouchStart = (e) => {
    if (window.innerWidth >= 768) return;
    
    isDragging.current = true;
    startX.current = e.touches[0].pageX - filterWrapperRef.current.offsetLeft;
    scrollLeft.current = filterWrapperRef.current.scrollLeft;
    filterWrapperRef.current.classList.add('dragging');
  };

  const handleTouchMove = (e) => {
    if (!isDragging.current || window.innerWidth >= 768) return;
    
    const x = e.touches[0].pageX - filterWrapperRef.current.offsetLeft;
    const walk = (x - startX.current) * 2;
    filterWrapperRef.current.scrollLeft = scrollLeft.current - walk;
  };

  const handleTouchEnd = () => {
    isDragging.current = false;
    filterWrapperRef.current?.classList.remove('dragging');
  };

  return (
    <Section>
      <Center>
        <HeaderRow>
          <TitleGroup>
            <Title>Nouveautés</Title>
            <Badge>New</Badge>
          </TitleGroup>
          
          <FilterWrapper 
            ref={filterWrapperRef}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <FilterChip 
              ref={el => filterChipsRef.current["all"] = el}
              active={activeFilter === "all"} 
              onClick={() => handleFilterClick("all")}
            >
              Tous
            </FilterChip>
            {categories.map(cat => (
              <FilterChip 
                key={cat._id} 
                ref={el => filterChipsRef.current[cat._id] = el}
                active={activeFilter === cat._id} 
                onClick={() => handleFilterClick(cat._id)}
              >
                {cat.name}
              </FilterChip>
            ))}
          </FilterWrapper>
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