import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Center from '@/components/Center';
import ProductBox from '@/components/ProductBox';
import styled from 'styled-components';

// --- Styles Modernes ---

const PageWrapper = styled.div`
  background-color: #f8f9fa;
  min-height: 100vh;
  margin-top: 70px;
  padding: 30px 0;
  font-family: 'Inter', -apple-system, sans-serif;
`;

const CategoryContainer = styled.div`
  display: flex;
  gap: 40px;
  margin-top: 20px;

  @media (max-width: 900px) {
    flex-direction: column;
    gap: 20px;
  }
`;

// --- Sidebar Modernisée ---
const Sidebar = styled.aside`
  flex: 0 0 280px;
  background: white;
  border-radius: 24px;
  padding: 25px;
  height: fit-content;
  box-shadow: 0 10px 30px rgba(0,0,0,0.04);
  position: sticky;
  top: 100px;
  border: 1px solid rgba(0,0,0,0.02);

  @media (max-width: 900px) {
    position: static;
    width: 100%;
    padding: 20px;
  }
`;

const SidebarHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 25px;
  
  h3 {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 700;
    color: #1a1a1a;
    letter-spacing: -0.5px;
  }

  .toggle-icon {
    display: none;
    background: #f0f0f0;
    padding: 5px;
    border-radius: 8px;
  }

  @media (max-width: 900px) {
    cursor: pointer;
    .toggle-icon { display: block; }
  }
`;

const SubCategoryList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;

  @media (max-width: 900px) {
    display: ${({ $isOpen }) => ($isOpen ? 'flex' : 'none')};
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 10px;
  }
`;

const SubCategoryItem = styled.li`
  a {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 18px;
    border-radius: 16px;
    background: ${({ active }) => (active ? '#1a1a1a' : 'transparent')};
    color: ${({ active }) => (active ? 'white' : '#555')};
    text-decoration: none;
    font-weight: 500;
    font-size: 0.95rem;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border: 1px solid ${({ active }) => (active ? '#1a1a1a' : 'transparent')};

    &:hover {
      background: ${({ active }) => (active ? '#1a1a1a' : '#f0f0f0')};
      transform: translateX(${({ active }) => (active ? '0' : '5px')});
    }

    .count {
      margin-left: auto;
      background: ${({ active }) => (active ? 'rgba(255,255,255,0.2)' : '#eee')};
      color: ${({ active }) => (active ? 'white' : '#888')};
      padding: 2px 10px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
    }
  }
`;

const MainContent = styled.main`
  flex: 1;
`;

const CategoryHeader = styled.div`
  margin-bottom: 35px;
`;

const Breadcrumb = styled.div`
  font-size: 0.85rem;
  color: #adb5bd;
  margin-bottom: 12px;
  font-weight: 500;

  a {
    color: #1a1a1a;
    text-decoration: none;
    &:hover { text-decoration: underline; }
  }
`;

const CategoryTitle = styled.h1`
  font-size: 2.8rem;
  font-weight: 800;
  margin: 0;
  color: #1a1a1a;
  letter-spacing: -1.5px;
`;

const SortBar = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 30px;

  select {
    padding: 12px 20px;
    border: 1px solid #e0e0e0;
    border-radius: 14px;
    background: white;
    font-weight: 600;
    color: #1a1a1a;
    cursor: pointer;
    transition: 0.2s;
    outline: none;
    box-shadow: 0 2px 5px rgba(0,0,0,0.02);

    &:hover { border-color: #1a1a1a; }
  }
`;

// --- GRID PRODUITS FLEX / BOX ---
const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 30px;
  
  /* El style mta3 el "Box" yji mrigel f west el ProductBox component */
`;

const NoProducts = styled.div`
  text-align: center;
  padding: 80px 20px;
  background: white;
  border-radius: 30px;
  color: #888;
  font-size: 1.1rem;
  border: 2px dashed #eee;
`;

// --- Composant principal ---
export default function CategoryPage({ category, subCategories, products, activeSubId }) {
  const router = useRouter();
  const [sort, setSort] = useState('default');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const sortedProducts = [...products];
  if (sort === 'priceAsc') sortedProducts.sort((a, b) => a.price - b.price);
  if (sort === 'priceDesc') sortedProducts.sort((a, b) => b.price - a.price);

  const getProductCount = (subId) => {
    if (!subId) return products.length;
    return products.filter(p => p.category?.toString() === subId).length;
  };

  return (
    <PageWrapper>
      <Header />
      <Center>
        <CategoryContainer>
          <Sidebar>
            <SidebarHeader onClick={() => setSidebarOpen(!sidebarOpen)}>
              <h3>Explore</h3>
              <span className="toggle-icon">{sidebarOpen ? '✕' : '☰'}</span>
            </SidebarHeader>
            <SubCategoryList $isOpen={sidebarOpen}>
              <SubCategoryItem active={!activeSubId}>
                <Link href={`/category/${category._id}`}>
                  <span>Toute la collection</span>
                  <span className="count">{products.length}</span>
                </Link>
              </SubCategoryItem>
              {subCategories.map((sub) => (
                <SubCategoryItem key={sub._id} active={activeSubId === sub._id}>
                  <Link href={`/category/${category._id}?sub=${sub._id}`}>
                    {sub.image && <img src={sub.image} alt="" width="20" height="20" style={{ borderRadius: '6px' }} />}
                    <span>{sub.name}</span>
                    <span className="count">{getProductCount(sub._id)}</span>
                  </Link>
                </SubCategoryItem>
              ))}
            </SubCategoryList>
          </Sidebar>

          <MainContent>
            <CategoryHeader>
              <Breadcrumb>
                <Link href="/">Accueil</Link> / {category.name}
              </Breadcrumb>
              <CategoryTitle>{category.name}</CategoryTitle>
            </CategoryHeader>

            <SortBar>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="default">Sort: Newest</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
              </select>
            </SortBar>

            {sortedProducts.length > 0 ? (
              <ProductsGrid>
                {sortedProducts.map((product) => (
                  <ProductBox key={product._id} {...product} />
                ))}
              </ProductsGrid>
            ) : (
              <NoProducts>Aucun produit disponible pour le moment.</NoProducts>
            )}
          </MainContent>
        </CategoryContainer>
      </Center>
    </PageWrapper>
  );
}

// getServerSideProps ya93ed kima houwa bech matetbadalchi el logic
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

  const products = await Product.find({ category: targetCategoryId }).sort({ createdAt: -1 }).lean();

  return {
    props: {
      category: JSON.parse(JSON.stringify(category)),
      subCategories: JSON.parse(JSON.stringify(subCategories)),
      products: JSON.parse(JSON.stringify(products)),
      activeSubId: subId || null,
    },
  };
}