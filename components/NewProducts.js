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
`;

const HeaderRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 30px;
  border-bottom: 1px solid #eee;
  padding-bottom: 20px;

  @media (min-width: 768px) {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
`;

const TitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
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

const FilterChip = styled.button`
  background: ${({ active }) => (active ? "#1f387e" : "white")};
  color: ${({ active }) => (active ? "white" : "#666")};
  border: 1px solid ${({ active }) => (active ? "#1f387e" : "#ddd")};
  padding: 8px 16px;
  border-radius: 25px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  user-select: none;
`;

const FilterWrapper = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
  scroll-behavior: smooth;
  cursor: grab;

  &::-webkit-scrollbar {
    display: none;
  }

  &.dragging {
    cursor: grabbing;
    user-select: none;
    scroll-behavior: auto;
  }

  @media (min-width: 768px) {
    flex-wrap: wrap;
    overflow-x: visible;
    cursor: default;
  }
`;

const Title = styled.h2`
  font-size: 1.6rem;
  font-weight: 800;
`;

export default function NewProducts({ products }) {
  const [categories, setCategories] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [displayProducts, setDisplayProducts] = useState(products);

  const filterWrapperRef = useRef(null);
  const filterChipsRef = useRef({});

  // drag / swipe
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  useEffect(() => {
    axios.get("/api/categories").then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    if (activeFilter === "all") {
      setDisplayProducts(products.slice(0, 8));
    } else {
      setDisplayProducts(products.filter(p => p.category === activeFilter));
    }

    // AUTO CENTER
    if (window.innerWidth < 768) {
      const wrapper = filterWrapperRef.current;
      const chip = filterChipsRef.current[activeFilter];
      if (!wrapper || !chip) return;

      const wRect = wrapper.getBoundingClientRect();
      const cRect = chip.getBoundingClientRect();

      const offset =
        cRect.left -
        wRect.left -
        wRect.width / 2 +
        cRect.width / 2;

      wrapper.scrollTo({
        left: wrapper.scrollLeft + offset,
        behavior: "smooth",
      });
    }
  }, [activeFilter, products]);

  const handleFilterClick = (id) => {
    setActiveFilter(id);
  };

  // 🖱️ MOUSE DRAG (PC + mobile)
  const handleMouseDown = (e) => {
    isDragging.current = true;
    startX.current = e.pageX - filterWrapperRef.current.offsetLeft;
    scrollLeft.current = filterWrapperRef.current.scrollLeft;
    filterWrapperRef.current.classList.add("dragging");
    e.preventDefault();
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;
    const x = e.pageX - filterWrapperRef.current.offsetLeft;
    const walk = (x - startX.current) * 2;
    filterWrapperRef.current.scrollLeft = scrollLeft.current - walk;
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    filterWrapperRef.current.classList.remove("dragging");
  };

  const handleMouseLeave = handleMouseUp;

  // 📱 TOUCH (mobile)
  const handleTouchStart = (e) => {
    isDragging.current = true;
    startX.current =
      e.touches[0].pageX - filterWrapperRef.current.offsetLeft;
    scrollLeft.current = filterWrapperRef.current.scrollLeft;
    filterWrapperRef.current.classList.add("dragging");
  };

  const handleTouchMove = (e) => {
    if (!isDragging.current) return;
    const x = e.touches[0].pageX - filterWrapperRef.current.offsetLeft;
    const walk = (x - startX.current) * 2;
    filterWrapperRef.current.scrollLeft = scrollLeft.current - walk;
  };

  const handleTouchEnd = () => {
    isDragging.current = false;
    filterWrapperRef.current.classList.remove("dragging");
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
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <FilterChip
              ref={(el) => (filterChipsRef.current["all"] = el)}
              active={activeFilter === "all"}
              onClick={() => handleFilterClick("all")}
            >
              Tous
            </FilterChip>

            {categories.map((cat) => (
              <FilterChip
                key={cat._id}
                ref={(el) => (filterChipsRef.current[cat._id] = el)}
                active={activeFilter === cat._id}
                onClick={() => handleFilterClick(cat._id)}
              >
                {cat.name}
              </FilterChip>
            ))}
          </FilterWrapper>
        </HeaderRow>

        <ProductsGrid products={displayProducts} />
      </Center>
    </Section>
  );
}
