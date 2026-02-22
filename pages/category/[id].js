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
  background-color: #f8f9fa;
  min-height: 100vh;
  margin-top: 50px;
  padding: 20px 0 100px 0;
`;

const TopBanner = styled.div`
  padding: 30px 0;
  background: #fff;
  border-bottom: 1px solid #eee;
  margin-bottom: 40px;
`;

const Breadcrumb = styled.div`
  font-size: 0.85rem;
  color: #888;
  display: flex;
  gap: 8px;
  justify-content: center;
  
  a {
    text-decoration: none;
    color: #5542F6;
    font-weight: 500;
    &:hover { text-decoration: underline; }
  }
`;

const CategoryContainer = styled.div`
  display: flex;
  gap: 40px;
  align-items: flex-start;
  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const Sidebar = styled.aside`
  flex: 0 0 240px;
  background: #fff;
  padding: 25px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.03);
  
  h2 {
    font-size: 0.9rem;
    text-transform: uppercase;
    color: #1d1d1f;
    letter-spacing: 1px;
    margin-bottom: 20px;
    font-weight: 800;
  }
`;

const SubCategoryList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const SubCategoryItem = styled.li`
  margin-bottom: 8px;
  a {
    display: block;
    padding: 10px 15px;
    border-radius: 10px;
    text-decoration: none;
    color: ${props => props.active ? '#fff' : '#555'};
    background: ${props => props.active ? '#5542F6' : 'transparent'};
    font-weight: ${props => props.active ? '600' : '400'};
    font-size: 0.9rem;
    transition: all 0.2s ease;
    
    &:hover {
      background: ${props => props.active ? '#5542F6' : '#f0f0ff'};
      color: ${props => props.active ? '#fff' : '#5542F6'};
    }
  }
`;

const MainContent = styled.main`
  flex: 1;
`;

const ContentHeader = styled.div`
  margin-bottom: 30px;
  h1 {
    font-size: 2rem;
    font-weight: 800;
    color: #1d1d1f;
    margin-bottom: 10px;
  }
  p {
    color: #666;
    line-height: 1.6;
    font-size: 1rem;
    max-width: 800px;
  }
`;

const FilterBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  padding: 15px 25px;
  border-radius: 14px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.02);
`;

const ViewIcons = styled.div`
  display: flex;
  gap: 10px;
  button {
    background: #f5f5f7;
    border: none;
    border-radius: 8px;
    padding: 8px 12px;
    cursor: pointer;
    font-size: 1.1rem;
    color: #aaa;
    transition: all 0.2s;
    &.active { 
      background: #5542F6;
      color: #fff; 
    }
  }
`;

const SortWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  span { font-size: 0.85rem; color: #888; font-weight: 500; }
  select {
    padding: 8px 12px;
    border: 1px solid #eee;
    border-radius: 8px;
    font-size: 0.9rem;
    outline: none;
    background: #fff;
    cursor: pointer;
    &:focus { border-color: #5542F6; }
  }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  @media (max-width: 1100px) { grid-template-columns: repeat(2, 1fr); }
  @media (max-width: 500px) { grid-template-columns: 1fr; }
`;

// --- Main Component ---
export default function CategoryPage({ category, subCategories = [], products = [], activeSubId }) {
  const [sort, setSort] = useState('default');
  const [view, setView] = useState('grid');

  const sortedProducts = Array.isArray(products) ? [...products] : [];
  if (sort === 'priceAsc') sortedProducts.sort((a, b) => a.price - b.price);
  else if (sort === 'priceDesc') sortedProducts.sort((a, b) => b.price - a.price);

  return (
    <>
      <Header />
      <PageWrapper>
        <TopBanner>
          <Center>
            <Breadcrumb>
              <Link href="/">Accueil</Link> <span>/</span> 
              <Link href="/categories">Catégories</Link> <span>/</span> 
              <span style={{color: '#1d1d1f', fontWeight: 'bold'}}>{category.name}</span>
            </Breadcrumb>
          </Center>
        </TopBanner>

        <Center>
          <CategoryContainer>
            <Sidebar>
              <h2>Sous-Catégories</h2>
              <SubCategoryList>
                <SubCategoryItem active={!activeSubId}>
                  <Link href={`/category/${category._id}`}>Toutes les pièces</Link>
                </SubCategoryItem>
                {subCategories.map((sub) => (
                  <SubCategoryItem key={sub._id} active={activeSubId === sub._id}>
                    <Link href={`/category/${category._id}?sub=${sub._id}`}>
                      {sub.name}
                    </Link>
                  </SubCategoryItem>
                ))}
              </SubCategoryList>
            </Sidebar>

            <MainContent>
              <ContentHeader>
                <h1>{category.name}</h1>
                <p>{category.description || "Explorez notre sélection de produits de haute qualité."}</p>
              </ContentHeader>

              <FilterBar>
                <ViewIcons>
                  <button className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')}>⠿</button>
                  <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>☰</button>
                </ViewIcons>
                
                <SortWrapper>
                  <span>Trier par :</span>
                  <select value={sort} onChange={e => setSort(e.target.value)}>
                    <option value="default">Plus récents</option>
                    <option value="priceAsc">Prix croissant</option>
                    <option value="priceDesc">Prix décroissant</option>
                  </select>
                </SortWrapper>
              </FilterBar>

              {sortedProducts.length > 0 ? (
                <ProductsGrid>
                  {sortedProducts.map((product) => (
                    <ProductBox key={product._id} {...product} />
                  ))}
                </ProductsGrid>
              ) : (
                <div style={{textAlign:'center', padding:'80px', background:'#fff', borderRadius:'20px', border:'2px dashed #eee'}}>
                   <p style={{fontSize:'1.1rem', color:'#888'}}>Aucun produit trouvé dans cette section.</p>
                </div>
              )}
            </MainContent>
          </CategoryContainer>
        </Center>
      </PageWrapper>
    </>
  );
}

export async function getServerSideProps(context) {
  const { mongooseConnect } = require('@/lib/mongoose');
  const { Category } = require('@/models/Category');
  const { Product } = require('@/models/Product');

  try {
    await mongooseConnect();
    const { id } = context.query;
    const subId = context.query.sub || null;

    const category = await Category.findById(id).lean();
    if (!category) return { notFound: true };

    const subCategories = await Category.find({ parent: id }).lean();
    const subIds = subCategories.map((s) => s._id.toString());

    let productFilter = {};
    if (subId && (subIds.includes(subId) || subId === id)) {
      productFilter = { category: subId };
    } else {
      productFilter = { category: { $in: [id, ...subIds] } };
    }

    const targetProducts = await Product.find(productFilter).sort({ createdAt: -1 }).lean();

    return {
      props: {
        category: JSON.parse(JSON.stringify(category)),
        subCategories: JSON.parse(JSON.stringify(subCategories)),
        products: JSON.parse(JSON.stringify(targetProducts)),
        activeSubId: subId,
      },
    };
  } catch (e) {
    return { props: { products: [] } };
  }
}