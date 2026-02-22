"use client";

import Header from "@/components/Header";
import Center from "@/components/Center";
import styled from "styled-components";
import Link from "next/link";
import ProductBox from "@/components/ProductBox";
import { useState } from "react";

// --- Styled Components ---
const PageWrapper = styled.div`
  background-color: #f8f9fa;
  min-height: 100vh;
  margin-top: 50px;
  padding: 40px 0 100px 0;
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

const CategorySection = styled.section`
  margin-bottom: 50px;
`;

const CategoryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
`;

const SectionTitle = styled.h2`
  font-size: 1.8rem;
  font-weight: 800;
  margin: 0;
  color: #1d1d1f;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const ShowAllLink = styled(Link)`
  color: #007bff;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
  &:hover {
    text-decoration: underline;
  }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  
  @media screen and (min-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 25px;
  }
`;

const ShowMoreCard = styled(Link)`
  background: #fff;
  border: 2px dashed #e0e0e0;
  border-radius: 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: #666;
  font-weight: 700;
  gap: 10px;
  min-height: 200px;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #007bff;
    color: #007bff;
    background: #f0f7ff;
  }
`;

const NoResults = styled.div`
  text-align: center;
  padding: 80px 20px;
  background: #fff;
  border-radius: 20px;
  border: 2px dashed #eee;
  color: #666;
`;

// --- Main Component ---
export default function CategoriesPage({ categoriesWithProducts = [] }) {
  const [phrase, setPhrase] = useState("");

  // Logic mrigla m3a protection mta3 el filter
  const filteredCategories = (categoriesWithProducts || [])
    .map((cat) => {
      if (!cat.products) return null;
      const filteredProducts = cat.products.filter((p) =>
        p.title.toLowerCase().includes(phrase.toLowerCase())
      );
      if (
        cat.name.toLowerCase().includes(phrase.toLowerCase()) ||
        filteredProducts.length > 0
      ) {
        return { ...cat, products: filteredProducts };
      }
      return null;
    })
    .filter((cat) => cat !== null);

  return (
    <>
      <Header />
      <PageWrapper>
        <Center>
          <TopSection>
            <SectionTitle>Catégories</SectionTitle>
            <SearchBox>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
              <SearchInput
                autoFocus
                value={phrase}
                onChange={(ev) => setPhrase(ev.target.value)}
                placeholder="Chercher produit ou catégorie..."
              />
            </SearchBox>
          </TopSection>

          {filteredCategories.length > 0 ? (
            filteredCategories.map((cat) => (
              <CategorySection key={cat._id}>
                <CategoryHeader>
                  <SectionTitle>{cat.name}</SectionTitle>
                  <ShowAllLink href={`/category/${cat._id}`}>
                    Voir tout
                  </ShowAllLink>
                </CategoryHeader>

                <ProductsGrid>
                  {cat.products.map((product) => (
                    <ProductBox key={product._id} {...product} />
                  ))}
                  {phrase === "" && (
                    <ShowMoreCard href={`/category/${cat._id}`}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                      </svg>
                      <span>Découvrir plus</span>
                    </ShowMoreCard>
                  )}
                </ProductsGrid>
              </CategorySection>
            ))
          ) : (
            <NoResults>
               <span>🔍</span>
               <h3>Aucun résultat</h3>
               <p>Pas de match pour "{phrase}"</p>
            </NoResults>
          )}
        </Center>
      </PageWrapper>
    </>
  );
}

export async function getServerSideProps() {
  const { mongooseConnect } = require("@/lib/mongoose");
  const { Category } = require("@/models/Category");
  const { Product } = require("@/models/Product");

  try {
    await mongooseConnect();
    const categories = await Category.find();
    const categoriesWithProducts = [];

    for (const cat of categories) {
      const subCats = await Category.find({ parent: cat._id });
      const catIds = [cat._id, ...subCats.map((c) => c._id)];

      const products = await Product.find({ category: { $in: catIds } }, null, {
        limit: 3,
        sort: { _id: -1 },
      });

      if (products.length > 0) {
        categoriesWithProducts.push({
          _id: cat._id.toString(),
          name: cat.name,
          products: JSON.parse(JSON.stringify(products)),
        });
      }
    }

    return {
      props: {
        categoriesWithProducts: JSON.parse(JSON.stringify(categoriesWithProducts)),
      },
    };
  } catch (e) {
    return { props: { categoriesWithProducts: [] } };
  }
}