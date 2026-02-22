"use client";

import Header from "@/components/Header";
import styled from "styled-components";
import Center from "@/components/Center";
import ProductsGrid from "@/components/ProductsGrid";
import Title from "@/components/Title";
import { useState } from "react";
import { mongooseConnect } from "@/lib/mongoose";
import { Product } from "@/models/Product";

// --- Styled Components ---
const PageContent = styled.div`
  background-color: #f8f9fa;
  margin-top: 50px;
  padding: 40px 0 100px 0;
  min-height: 100vh;
`;

const TopSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 40px;
  
  @media screen and (min-width: 768px) {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
`;

const SearchBox = styled.div`
  position: relative;
  width: 100%;
  max-width: 400px;
  
  svg {
    position: absolute;
    left: 15px;
    top: 50%;
    transform: translateY(-50%);
    color: #aaa;
    width: 18px;
    height: 18px;
  }
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 14px 20px 14px 45px;
  border-radius: 12px;
  border: 1px solid #e0e0e0;
  font-size: 0.95rem;
  outline: none;
  background-color: #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
  transition: all 0.25s ease;
  
  &:focus {
    border-color: #222;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }
`;

const NoResults = styled.div`
  text-align: center;
  padding: 80px 20px;
  background: #fff;
  border-radius: 20px;
  border: 2px dashed #eee;
  color: #666;
  
  span {
    display: block;
    font-size: 3rem;
    margin-bottom: 10px;
  }
  
  h3 {
    font-size: 1.2rem;
    color: #333;
    margin-bottom: 5px;
  }
`;

const StyledTitle = styled(Title)`
  margin-bottom: 0;
`;

// --- Main Component ---
export default function ProductsPage({ products = [] }) {
  const [phrase, setPhrase] = useState("");

  // Protection contre l'erreur "filter of undefined" pendant le build
  const filteredProducts = Array.isArray(products) 
    ? products.filter((p) => p.title.toLowerCase().includes(phrase.toLowerCase()))
    : [];

  return (
    <>
      <Header />
      <PageContent>
        <Center>
          <TopSection>
            <StyledTitle>Tous les produits</StyledTitle>
            
            <SearchBox>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
              <SearchInput
                value={phrase}
                onChange={(ev) => setPhrase(ev.target.value)}
                placeholder="Rechercher un produit..."
              />
            </SearchBox>
          </TopSection>

          {filteredProducts.length > 0 ? (
            <ProductsGrid products={filteredProducts} />
          ) : (
            <NoResults>
              <span>🔍</span>
              <h3>{phrase ? "Aucun résultat trouvé" : "Pas de produits"}</h3>
              {phrase && <p>Désolé, nous n'avons rien trouvé pour "{phrase}".</p>}
            </NoResults>
          )}
        </Center>
      </PageContent>
    </>
  );
}

// --- Server Side Data Fetching ---
export async function getServerSideProps() {
  try {
    await mongooseConnect();
    const products = await Product.find({}, null, { sort: { _id: -1 } });
    return {
      props: {
        products: JSON.parse(JSON.stringify(products)) || [],
      },
    };
  } catch (error) {
    console.error("Database error:", error);
    return {
      props: {
        products: [],
      },
    };
  }
}