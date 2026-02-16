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

// --- STYLES MODERNES (Apple/Minimalist Style) ---

const PageWrapper = styled.div`
  background-color: #f5f5f7;
  min-height: 100vh;
  padding-top: 40px;
  padding-bottom: 60px;
`;

const CategoryLayout = styled.div`
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 30px;
  margin-top: 20px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

// --- Sidebar Modern Design ---
const Sidebar = styled.aside`
  background: white;
  border-radius: 24px;
  padding: 25px;
  height: fit-content;
  position: sticky;
  top: 100px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.04);
  border: 1px solid rgba(0,0,0,0.05);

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
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const SubCategoryNav = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 8px;

  @media (max-width: 900px) {
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 5px;
    &::-webkit-scrollbar { display: none; }
  }
`;

const StyledNavLink = styled(Link)`
  text-decoration: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-radius: 15px;
  font-size: 0.95rem;
  font-weight: 500;
  transition: all 0.3s ease;
  
  background: ${props => props.$active ? '#0071e3' : '#f9f9fb'};
  color: ${props => props.$active ? 'white' : '#424245'};

  &:hover {
    background: ${props => props.$active ? '#0071e3' : '#f0f0f2'};
    transform: translateX(5px);
  }

  @media (max-width: 900px) {
    white-space: nowrap;
    &:hover { transform: none; }
  }
`;

// --- Main Section Design ---
const MainSection = styled.section`
  width: 100%;
`;

const TopHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  
  h1 {
    font-size: 2rem;
    font-weight: 700;
    color: #1d1d1f;
    margin: 0;
  }

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
`;

const SortDropdown = styled.select`
  padding: 10px 15px;
  border-radius: 12px;
  border: 1px solid #d2d2d7;
  background: white;
  font-weight: 500;
  outline: none;
  cursor: pointer;
  &:focus { border-color: #0071e3; }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 25px;
`;

// --- PAGE COMPONENT ---

export default function CategoryPage({ 
  mainCategory, 
  subCategories, 
  products, 
  activeId 
}) {
  const [sort, setSort] = useState('newest');

  // Logic Tri
  const sortedProducts = [...products].sort((a, b) => {
    if (sort === 'priceAsc') return a.price - b.price;
    if (sort === 'priceDesc') return b.price - a.price;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <PageWrapper>
      <Header />
      <Center>
        <CategoryLayout>
          
          {/* Sidebar fixée avec toutes les sous-catégories */}
          <Sidebar>
            <SidebarTitle>Rayons</SidebarTitle>
            <SubCategoryNav>
              <StyledNavLink 
                href={`/category/${mainCategory._id}`} 
                $active={activeId === mainCategory._id}
              >
                Tout voir
              </StyledNavLink>
              
              {subCategories.map(sub => (
                <StyledNavLink 
                  key={sub._id}
                  href={`/category/${mainCategory._id}?sub=${sub._id}`}
                  $active={activeId === sub._id}
                >
                  {sub.name}
                </StyledNavLink>
              ))}
            </SubCategoryNav>
          </Sidebar>

          {/* Liste des produits sous forme de BOX */}
          <MainSection>
            <TopHeader>
              <div>
                <h1>{activeId === mainCategory._id ? mainCategory.name : subCategories.find(s => s._id === activeId)?.name}</h1>
                <p style={{color: '#86868b', margin: '5px 0 0'}}>{products.length} produits</p>
              </div>
              
              <SortDropdown value={sort} onChange={e => setSort(e.target.value)}>
                <option value="newest">Nouveautés</option>
                <option value="priceAsc">Prix: Croissant</option>
                <option value="priceDesc">Prix: Décroissant</option>
              </SortDropdown>
            </TopHeader>

            {sortedProducts.length > 0 ? (
              <ProductsGrid>
                {sortedProducts.map(product => (
                  <ProductBox key={product._id} {...product} />
                ))}
              </ProductsGrid>
            ) : (
              <div style={{textAlign:'center', padding:'100px 0', color:'#86868b'}}>
                Aucun produit trouvé dans cette catégorie.
              </div>
            )}
          </MainSection>

        </CategoryLayout>
      </Center>
    </PageWrapper>
  );
}

// --- SERVER SIDE LOGIC ---

export async function getServerSideProps(context) {
  await mongooseConnect();
  const { id, sub } = context.query;

  // 1. Njibou el category el kbira dima (Parent)
  const category = await Category.findById(id).lean();
  
  // 2. Njibou el "sub-categories" mta3ha
  const subCategories = await Category.find({ parent: id }).lean();

  // 3. Filter: ken famma 'sub' f el URL nasta3mlouh, sinon nasta3mlou el 'id' el kbir
  const targetId = sub || id;
  
  // 4. Njibou el produits mta3 el targetId barka
  const products = await Product.find({ category: targetId }, null, {sort:{'_id':-1}}).lean();

  return {
    props: {
      mainCategory: JSON.parse(JSON.stringify(category)),
      subCategories: JSON.parse(JSON.stringify(subCategories)),
      products: JSON.parse(JSON.stringify(products)),
      activeId: targetId,
    },
  };
}