import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState } from 'react';
import Header from '@/components/Header';
import Center from '@/components/Center';
import ProductBox from '@/components/ProductBox';
import styled from 'styled-components';
import { mongooseConnect } from '@/lib/mongoose';
import { Category } from '@/models/Category';
import { Product } from '@/models/Product';

// --- Styled Components (Modern Design) ---

const PageWrapper = styled.div`
  background-color: #fbfbfd;
  min-height: 100vh;
  padding-top: 80px;
  padding-bottom: 60px;
`;

const CategoryGrid = styled.div`
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 40px;
  margin-top: 30px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
`;

const Sidebar = styled.aside`
  background: white;
  border-radius: 20px;
  padding: 25px;
  height: fit-content;
  position: sticky;
  top: 100px;
  border: 1px solid rgba(0,0,0,0.05);
  box-shadow: 0 4px 12px rgba(0,0,0,0.03);

  @media (max-width: 900px) {
    position: relative;
    top: 0;
    padding: 15px;
  }
`;

const SidebarTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: 20px;
  color: #1d1d1f;
  letter-spacing: -0.5px;
`;

const SubCategoryList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 6px;

  @media (max-width: 900px) {
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 10px;
    &::-webkit-scrollbar { display: none; }
  }
`;

const CategoryLink = styled(Link)`
  text-decoration: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 500;
  transition: all 0.2s ease-in-out;
  
  background: ${props => props.$active ? '#0071e3' : 'transparent'};
  color: ${props => props.$active ? 'white' : '#515154'};

  &:hover {
    background: ${props => props.$active ? '#0071e3' : '#f5f5f7'};
    transform: ${props => props.$active ? 'none' : 'translateX(4px)'};
  }

  span.count {
    font-size: 0.75rem;
    background: ${props => props.$active ? 'rgba(255,255,255,0.2)' : '#f0f0f2'};
    color: ${props => props.$active ? 'white' : '#86868b'};
    padding: 2px 8px;
    border-radius: 8px;
  }

  @media (max-width: 900px) {
    white-space: nowrap;
  }
`;

const MainContent = styled.div`
  width: 100%;
`;

const HeaderSection = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e5e5e5;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
`;

const TitleBox = styled.div`
  h1 {
    font-size: 2.4rem;
    font-weight: 700;
    margin: 0;
    color: #1d1d1f;
    letter-spacing: -1px;
  }
  span {
    color: #86868b;
    font-size: 1rem;
  }
`;

const SortWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  
  select {
    padding: 8px 16px;
    border-radius: 10px;
    border: 1px solid #d2d2d7;
    background-color: white;
    font-size: 0.9rem;
    cursor: pointer;
    outline: none;
    &:focus { border-color: #0071e3; }
  }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 30px;

  @media (max-width: 480px) {
    grid-template-columns: 1fr 1fr; /* Two columns on mobile */
    gap: 15px;
  }
`;

// --- Page Component ---

export default function CategoryPage({ category, subCategories, products, activeSubId }) {
  const [sort, setSort] = useState('default');

  // Sorting Logic
  const sortedProducts = [...products].sort((a, b) => {
    if (sort === 'priceAsc') return a.price - b.price;
    if (sort === 'priceDesc') return b.price - a.price;
    if (sort === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    return 0;
  });

  return (
    <PageWrapper>
      <Header />
      <Center>
        <CategoryGrid>
          {/* Left Sidebar */}
          <Sidebar>
            <SidebarTitle>Sous-catégories</SidebarTitle>
            <SubCategoryList>
              <CategoryLink 
                href={`/category/${category._id}`} 
                $active={!activeSubId}
              >
                <span>Toute la collection</span>
                <span className="count">{products.length}</span>
              </CategoryLink>
              
              {subCategories.map(sub => (
                <CategoryLink 
                  key={sub._id}
                  href={`/category/${category._id}?sub=${sub._id}`}
                  $active={activeSubId === sub._id}
                >
                  <span>{sub.name}</span>
                </CategoryLink>
              ))}
            </SubCategoryList>
          </Sidebar>

          {/* Right Products Area */}
          <MainContent>
            <HeaderSection>
              <TitleBox>
                <h1>{category.name}</h1>
                <span>{products.length} articles disponibles</span>
              </TitleBox>
              
              <SortWrapper>
                <select value={sort} onChange={e => setSort(e.target.value)}>
                  <option value="default">Trier par</option>
                  <option value="newest">Nouveautés</option>
                  <option value="priceAsc">Prix: Croissant</option>
                  <option value="priceDesc">Prix: Décroissant</option>
                </select>
              </SortWrapper>
            </HeaderSection>

            {sortedProducts.length > 0 ? (
              <ProductsGrid>
                {sortedProducts.map(product => (
                  <ProductBox key={product._id} {...product} />
                ))}
              </ProductsGrid>
            ) : (
              <div style={{textAlign:'center', padding:'80px 0', color:'#86868b'}}>
                Aucun produit n'a été trouvé dans cette section.
              </div>
            )}
          </MainContent>
        </CategoryGrid>
      </Center>
    </PageWrapper>
  );
}

// --- Data Fetching ---

export async function getServerSideProps(context) {
  await mongooseConnect();
  const { id, sub } = context.query;

  const category = await Category.findById(id).lean();
  const subCategories = await Category.find({ parent: id }).lean();

  // If a sub-category is selected, we filter by it, else we show all products of the main category
  const filterId = sub || id;
  
  // Logic simple: Get products belonging to the selected category (main or sub)
  const products = await Product.find({ category: filterId }, null, {sort:{'_id':-1}}).lean();

  return {
    props: {
      category: JSON.parse(JSON.stringify(category)),
      subCategories: JSON.parse(JSON.stringify(subCategories)),
      products: JSON.parse(JSON.stringify(products)),
      activeSubId: sub || null,
    },
  };
}