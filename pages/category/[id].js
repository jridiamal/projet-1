"use client";

import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState } from 'react';
import Header from '@/components/Header';
import Center from '@/components/Center';
import ProductBox from '@/components/ProductBox';
import styled from 'styled-components';

// --- Styles ---

const PageWrapper = styled.div`
  background-color: #fbfbfd;
  min-height: 100vh;
  padding-bottom: 100px;
`;

const CategoryContainer = styled.div`
  display: flex;
  gap: 40px;
  padding-top: 40px;

  @media (max-width: 900px) {
    flex-direction: column;
    gap: 20px;
  }
`;

// --- Sidebar Modernisé ---
const Sidebar = styled.aside`
  flex: 0 0 260px;
  position: sticky;
  top: 100px; /* Teb9a fix ki ta3mel scroll */
  height: fit-content;
  background: white;
  border-radius: 20px;
  padding: 25px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.04);
  border: 1px solid #f0f0f2;

  @media (max-width: 900px) {
    position: static;
    width: 100%;
    padding: 15px;
  }
`;

const SidebarHeader = styled.h3`
  margin: 0 0 20px 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: #1d1d1f;
  letter-spacing: -0.2px;
`;

const SubCategoryItem = styled.div`
  margin-bottom: 6px;

  a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-radius: 12px;
    text-decoration: none;
    font-size: 0.95rem;
    font-weight: 500;
    transition: all 0.2s ease;
    
    /* Active vs Normal */
    background: ${props => props.$active ? '#0066cc' : 'transparent'};
    color: ${props => props.$active ? 'white' : '#515154'};

    &:hover {
      background: ${props => props.$active ? '#0066cc' : '#f5f5f7'};
      transform: ${props => props.$active ? 'none' : 'translateX(5px)'};
    }
  }
`;

const Badge = styled.span`
  font-size: 0.75rem;
  background: ${props => props.$active ? 'rgba(255,255,255,0.2)' : '#f0f0f2'};
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 600;
`;

// --- Content Area ---
const MainContent = styled.main`
  flex: 1;
`;

const CategoryInfo = styled.div`
  margin-bottom: 30px;
  .breadcrumb {
    font-size: 0.85rem;
    color: #86868b;
    margin-bottom: 8px;
  }
  h1 {
    font-size: 2.5rem;
    font-weight: 700;
    color: #1d1d1f;
    margin: 0;
  }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 25px;
`;

export default function CategoryPage({ category, subCategories, products, activeSubId }) {
  const [sort, setSort] = useState('default');

  const sortedProducts = [...products];
  if (sort === 'priceAsc') sortedProducts.sort((a, b) => a.price - b.price);
  else if (sort === 'priceDesc') sortedProducts.sort((a, b) => b.price - a.price);

  return (
    <PageWrapper>
      <Header />
      <Center>
        <CategoryContainer>
          
          {/* Sidebar ala jnab */}
          <Sidebar>
            <SidebarHeader>Explorer</SidebarHeader>
            
            <SubCategoryItem $active={!activeSubId}>
              <Link href={`/category/${category._id}`}>
                <span>Tous les produits</span>
                <Badge $active={!activeSubId}>{products.length}</Badge>
              </Link>
            </SubCategoryItem>

            {subCategories.map((sub) => (
              <SubCategoryItem key={sub._id} $active={activeSubId === sub._id}>
                <Link href={`/category/${category._id}?sub=${sub._id}`}>
                  <span>{sub.name}</span>
                  {/* Optionnel: count spécifique par sub s'il existe */}
                </Link>
              </SubCategoryItem>
            ))}
          </Sidebar>

          {/* Produit ala jnab */}
          <MainContent>
            <CategoryInfo>
              <div className="breadcrumb">Produits / {category.name}</div>
              <h1>{category.name}</h1>
            </CategoryInfo>

            {/* Sort Bar */}
            <div style={{display:'flex', justifyContent:'flex-end', marginBottom:'20px'}}>
              <select 
                value={sort} 
                onChange={e => setSort(e.target.value)}
                style={{padding:'8px 15px', borderRadius:'10px', border:'1px solid #d2d2d7'}}
              >
                <option value="default">Trier par</option>
                <option value="priceAsc">Prix: Croissant</option>
                <option value="priceDesc">Prix: Décroissant</option>
              </select>
            </div>

            {sortedProducts.length > 0 ? (
              <ProductsGrid>
                {sortedProducts.map((product) => (
                  <ProductBox key={product._id} {...product} />
                ))}
              </ProductsGrid>
            ) : (
              <p style={{textAlign:'center', color:'#86868b', marginTop:'50px'}}>Aucun produit trouvé.</p>
            )}
          </MainContent>

        </CategoryContainer>
      </Center>
    </PageWrapper>
  );
}

// (Keep getServerSideProps as it is)
export async function getServerSideProps(context) {
    const { mongooseConnect } = require('@/lib/mongoose');
    const { Category } = require('@/models/Category');
    const { Product } = require('@/models/Product');
  
    await mongooseConnect();
  
    const { id } = context.query;
    const subId = context.query.sub || null;
  
    const category = await Category.findById(id).lean();
    if (!category) return { notFound: true };
  
    const subCategories = await Category.find({ parent: id }).lean();
  
    let targetCategoryId = id;
    if (subId && subCategories.some(sub => sub._id.toString() === subId)) {
      targetCategoryId = subId;
    }
  
    const products = await Product.find({ category: targetCategoryId })
      .sort({ createdAt: -1 })
      .lean();
  
    return {
      props: {
        category: JSON.parse(JSON.stringify(category)),
        subCategories: JSON.parse(JSON.stringify(subCategories)),
        products: JSON.parse(JSON.stringify(products)),
        activeSubId: subId || null,
      },
    };
  }