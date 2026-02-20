"use client";

import Header from "@/components/Header";
import Center from "@/components/Center";
import styled from "styled-components";
import Link from "next/link";
import ProductBox from "@/components/ProductBox";
import { useState } from "react"; // Import de useState

// --- Styled Components ---
const PageWrapper = styled.div`
  background-color: #f5f5f7;
  min-height: 100vh;
  margin-top: 60px;
padding: 20px 0 100px 0;
`;

// Nouveau style pour la barre de recherche
const SearchWrapper = styled.div`
  margin: 20px 0;
  display: flex;
  justify-content: flex-end;
`;

const SearchInput = styled.input`
  width: 100%;
  max-width: 500px;
  padding: 12px 20px;
  border-radius: 25px;
  border: 1px solid #ccc;
  font-size: 1rem;
  outline: none;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  transition: all 0.3s;
  &:focus {
    border-color: #007bff;
    box-shadow: 0 2px 10px rgba(0,123,255,0.2);
  }
`;

const CategorySection = styled.section`
  padding-top: 20px;
  margin-bottom: 30px;
`;

const CategoryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 25px;
`;

const PrimaryBlue = "#007bff";

const BackArrow = styled(Link)`
  text-decoration: none;
  font-size: 1.8rem;
  color: ${PrimaryBlue};
  font-weight: 700;
  transition: transform 0.2s;
  display: flex;
  align-items: center;
  &:hover { transform: translateX(-5px); }
`;

const SectionTitle = styled.h2`
  font-size: 2.2rem;
  font-weight: 800;
  margin: 0;
  color: #1d1d1f;
  flex-grow: 1;
  margin-left: 15px;
`;

const ShowAllLink = styled(Link)`
  color: ${PrimaryBlue};
  text-decoration: none;
  font-weight: 600;
  &:hover { text-decoration: underline; }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 25px;
`;

const ShowMoreCard = styled(Link)`
  background: #e8e8ed;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: #424245;
  font-weight: 700;
  gap: 10px;
  min-height: 350px;
  transition: all 0.3s ease;
  &:hover { 
    background: #d2d2d7; 
    color: #000; 
    transform: translateY(-5px);
  }
`;

const NoResults = styled.div`
  text-align: center;
  padding: 50px;
  color: #888;
  font-size: 1.2rem;
`;

// --- Main Component ---
export default function CategoriesPage({ categoriesWithProducts = [] }) {
  const [phrase, setPhrase] = useState(""); // État pour la recherche

  // Logique de filtrage
  const filteredCategories = categoriesWithProducts.map(cat => {
    // On filtre les produits qui correspondent au nom
    const filteredProducts = cat.products.filter(p => 
      p.title.toLowerCase().includes(phrase.toLowerCase())
    );
    
    // On retourne la catégorie seulement si le nom de la catégorie correspond 
    // OU si elle contient des produits qui correspondent
    if (cat.name.toLowerCase().includes(phrase.toLowerCase()) || filteredProducts.length > 0) {
      return { ...cat, products: filteredProducts };
    }
    return null;
  }).filter(cat => cat !== null);

  return (
    <PageWrapper>
      <Header />
      <Center>
        <SearchWrapper>
          <SearchInput 
            autoFocus
            value={phrase}
            onChange={ev => setPhrase(ev.target.value)}
            placeholder="Rechercher un produit ou une catégorie..." 
          />
        </SearchWrapper>

        {filteredCategories.length > 0 ? (
          filteredCategories.map((cat, index) => (
            <CategorySection key={cat._id}>
              <CategoryHeader>
                {index === 0 && phrase === "" && <BackArrow href={"/"}>←</BackArrow>}
                <SectionTitle>{cat.name}</SectionTitle>
                <ShowAllLink href={`/category/${cat._id}`}>Voir tout</ShowAllLink>
              </CategoryHeader>

              <ProductsGrid>
                {cat.products.map(product => (
                  <ProductBox key={product._id} {...product} />
                ))}

                {/* On cache "Découvrir plus" si on est en train de filtrer pour plus de clarté */}
                {phrase === "" && (
                  <ShowMoreCard href={`/category/${cat._id}`}>
                    <span>Découvrir plus</span>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </ShowMoreCard>
                )}
              </ProductsGrid>
            </CategorySection>
          ))
        ) : (
          <NoResults>Aucun résultat trouvé pour "{phrase}"</NoResults>
        )}
      </Center>
    </PageWrapper>
  );
}

// --- Server Side Data Fetching (Inchangé) ---
export async function getServerSideProps() {
    const { mongooseConnect } = require("@/lib/mongoose");
    const { Category } = require("@/models/Category");
    const { Product } = require("@/models/Product");

    await mongooseConnect();
    
    const categories = await Category.find();
    const categoriesWithProducts = [];

    for (const cat of categories) {
        const subCats = await Category.find({parent: cat._id});
        const catIds = [cat._id, ...subCats.map(c => c._id)];

        const products = await Product.find({ category: {$in: catIds} }, null, { 
            limit: 3, 
            sort: { '_id': -1 } 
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
        categoriesWithProducts: JSON.parse(JSON.stringify(categoriesWithProducts)) 
      } 
    };
}