"use client";

import Header from "@/components/Header";
import styled from "styled-components";
import Center from "@/components/Center";
import ProductsGrid from "@/components/ProductsGrid";
import Title from "@/components/Title";
import { useState } from "react";
import { mongooseConnect } from "@/lib/mongoose";
import { Product } from "@/models/Product";

// --- Styled Components Premium ---
const PageContent = styled.div`
  background: linear-gradient(to bottom, #ffffff, #f0f2f5);
  margin-top: 60px;
  padding: 50px 0 100px 0;
  min-height: 100vh;
`;

const TopSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 30px;
  margin-bottom: 50px;
  
  @media screen and (min-width: 768px) {
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-end;
  }
`;

const SearchContainer = styled.div`
  width: 100%;
  max-width: 450px;
`;

const SearchLabel = styled.label`
  display: block;
  font-[600] text-gray-400 text-[11px] uppercase tracking-[0.15em] mb-2 ml-1;
  font-size: 11px;
  color: #888;
  font-weight: bold;
  letter-spacing: 1px;
`;

const SearchBox = styled.div`
  position: relative;
  transition: transform 0.3s ease;
  
  &:focus-within {
    transform: translateY(-2px);
  }

  svg {
    position: absolute;
    left: 18px;
    top: 50%;
    transform: translateY(-50%);
    color: #3b82f6; // Blue color for icon
    width: 20px;
    height: 20px;
    z-index: 10;
  }
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 16px 20px 16px 52px;
  border-radius: 16px;
  border: 1px solid rgba(0,0,0,0.05);
  font-size: 1rem;
  outline: none;
  background: white;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  
  &::placeholder {
    color: #a0aec0;
  }

  &:focus {
    border-color: #3b82f6;
    box-shadow: 0 20px 25px -5px rgba(59, 130, 246, 0.1), 0 10px 10px -5px rgba(59, 130, 246, 0.04);
  }
`;

const NoResults = styled.div`
  text-align: center;
  padding: 100px 20px;
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
  border-radius: 30px;
  border: 1px solid #fff;
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.03);
  margin-top: 20px;
  
  .icon-circle {
    width: 80px;
    height: 80px;
    background: #f1f5f9;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 20px;
    font-size: 32px;
  }

  h3 {
    font-size: 1.5rem;
    color: #1a202c;
    font-weight: 800;
  }

  p {
    color: #718096;
    max-width: 300px;
    margin: 10px auto;
  }
`;

const StyledTitle = styled(Title)`
  font-size: 2.5rem;
  font-weight: 900;
  margin: 0;
  color: #1a202c;
  
  &::after {
    content: '';
    display: block;
    width: 40px;
    height: 4px;
    background: #3b82f6;
    margin-top: 8px;
    border-radius: 2px;
  }
`;

// --- Component Logic ---
export default function ProductsPage({ products = [] }) {
  const [phrase, setPhrase] = useState("");

  const filteredProducts = Array.isArray(products) 
    ? products.filter((p) => p.title.toLowerCase().includes(phrase.toLowerCase()))
    : [];

  return (
    <>
      <Header />
      <PageContent>
        <Center>
          <TopSection>
            <div>
              <StyledTitle>Explorez tout</StyledTitle>
            </div>
            
            <SearchContainer>
              <SearchLabel>Ma collection</SearchLabel>
              <SearchBox>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                </svg>
                <SearchInput
                  value={phrase}
                  onChange={(ev) => setPhrase(ev.target.value)}
                  placeholder="Trouver un article..."
                />
              </SearchBox>
            </SearchContainer>
          </TopSection>

          {filteredProducts.length > 0 ? (
            <ProductsGrid products={filteredProducts} />
          ) : (
            <NoResults>
              <div className="icon-circle">🔍</div>
              <h3>Aucune trouvaille</h3>
              <p>Nous n'avons pas pu trouver de résultats pour <strong>"{phrase}"</strong>.</p>
            </NoResults>
          )}
        </Center>
      </PageContent>
    </>
  );
}

export async function getServerSideProps() {
  try {
    await mongooseConnect();
    const products = await Product.find({}, null, { sort: { _id: -1 } });
    return {
      props: {
        products: JSON.parse(JSON.stringify(products)) || [],
      },
    };
  } catch (e) {
    return { props: { products: [] } };
  }
}