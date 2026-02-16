import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState } from 'react';
import Header from '@/components/Header';
import Center from '@/components/Center';
import ProductBox from '@/components/ProductBox';
import styled from 'styled-components';

// --- Styles ---
const PageWrapper = styled.div`
  background-color: #f5f5f7;
  min-height: 100vh;
  margin-top: 60px;
  padding: 20px 0 120px 0; /* Padding-bottom kbir lel navigation barre */
`;

const CategoryContainer = styled.div`
  display: flex;
  flex-direction: row;
  gap: 30px;
  margin-top: 30px;
  align-items: flex-start;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 20px;
  }
`;

const Sidebar = styled.aside`
  flex: 0 0 250px;
  position: sticky;
  top: 80px;
  
  @media (max-width: 768px) {
    flex: auto;
    width: 100%;
    position: static;
    margin-bottom: 10px;
  }
`;

// SidebarHeader baddelneh bech iji horizontal fel mobile ken t7eb
const SidebarHeader = styled.div`
  display: none; /* Na7ineh el header kima t7eb enti */
  
  @media (min-width: 769px) {
    display: block;
    margin-bottom: 20px;
    h3 { margin: 0; font-size: 1.2rem; font-weight: 600; }
  }
`;

const SubCategoryList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: block; /* Dima dharine */

  @media (max-width: 768px) {
    display: flex;
    flex-wrap: wrap; /* Bechi ijiw ba7dha b3adh'hom fel mobile ken barcha */
    gap: 10px;
  }
`;

const SubCategoryItem = styled.li`
  margin-bottom: 8px;

  @media (max-width: 768px) {
    margin-bottom: 0;
  }

  a {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 15px;
    border-radius: 8px;
    text-decoration: none;
    white-space: nowrap; /* Bechi ma yarja3ch lel star fel mobile */
    color: ${({ active }) => (active ? '#007bff' : '#333')};
    background-color: ${({ active }) => (active ? 'rgba(0, 123, 255, 0.08)' : '#fff')};
    border: 1px solid ${({ active }) => (active ? '#007bff' : '#eee')};
    font-weight: ${({ active }) => (active ? '600' : '400')};
    transition: all 0.2s ease;

    .count {
      margin-left: auto;
      background: #e9ecef;
      padding: 2px 8px;
      border-radius: 20px;
      font-size: 0.75rem;
      color: #495057;
      @media (max-width: 768px) {
          margin-left: 5px;
      }
    }
  }
`;

const MainContent = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const CategoryHeader = styled.div`
  margin-bottom: 25px;
`;

const Breadcrumb = styled.div`
  font-size: 0.9rem;
  color: #6c757d;
  margin-bottom: 10px;
  a { color: #007bff; text-decoration: none; }
`;

const CategoryTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 800;
  margin: 0;
  color: #1d1d1f;
  @media (max-width: 768px) { font-size: 1.8rem; }
`;

const ProductsGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  flex-direction: row;
  gap: 20px;

  & > * {
    flex: 0 0 calc(33.33% - 14px);
    min-width: 200px;
  }

  @media (max-width: 1024px) {
    & > * { flex: 0 0 calc(50% - 10px); }
  }

  @media (max-width: 768px) {
    & > * { 
      flex: 0 0 100%; 
      margin-bottom: 10px;
    }
  }
`;

export default function CategoryPage({
  category,
  subCategories,
  products,
  activeSubId,
  counts,
}) {
  const [sort, setSort] = useState('default');

  const sortedProducts = [...products];
  if (sort === 'priceAsc') sortedProducts.sort((a, b) => a.price - b.price);
  else if (sort === 'priceDesc') sortedProducts.sort((a, b) => b.price - a.price);
  else if (sort === 'nameAsc') sortedProducts.sort((a, b) => a.title.localeCompare(b.title));
  else if (sort === 'nameDesc') sortedProducts.sort((a, b) => b.title.localeCompare(a.title));

  return (
    <PageWrapper>
      <Header />
      <Center>
        <CategoryContainer>
          <MainContent>
            <CategoryHeader>
              <Breadcrumb>
                <Link href="/">Accueil</Link> / <Link href="/categories">Catégories</Link> / {category.name}
              </Breadcrumb>
              <CategoryTitle>{category.name}</CategoryTitle>
            </CategoryHeader>

            <Sidebar>
              <SubCategoryList>
                <SubCategoryItem active={!activeSubId}>
                  <Link href={`/category/${category._id}`}>
                    <span>Tous les produits</span>
                    <span className="count">{counts.total}</span>
                  </Link>
                </SubCategoryItem>
                {subCategories.map((sub) => (
                  <SubCategoryItem key={sub._id} active={activeSubId === sub._id}>
                    <Link href={`/category/${category._id}?sub=${sub._id}`}>
                      {sub.image && (
                        <img src={sub.image} alt="" width="20" height="20" style={{ borderRadius: '4px' }} />
                      )}
                      <span>{sub.name}</span>
                      <span className="count">{counts[sub._id] || 0}</span>
                    </Link>
                  </SubCategoryItem>
                ))}
              </SubCategoryList>
            </Sidebar>

            {sortedProducts.length > 0 ? (
              <ProductsGrid>
                {sortedProducts.map((product) => (
                  <ProductBox key={product._id} {...product} />
                ))}
              </ProductsGrid>
            ) : (
              <p style={{textAlign:'center', padding:'50px'}}>Aucun produit trouvé.</p>
            )}
          </MainContent>
        </CategoryContainer>
      </Center>
    </PageWrapper>
  );
}

// getServerSideProps (tab9a kima hiya mrigla...)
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
  const subIds = subCategories.map((s) => s._id.toString());

  let productFilter = {};
  if (subId && subIds.includes(subId)) {
    productFilter = { category: subId };
  } else {
    productFilter = { category: { $in: [id, ...subIds] } };
  }

  const targetProducts = await Product.find(productFilter).sort({ createdAt: -1 }).lean();
  const allProducts = await Product.find({ category: { $in: [id, ...subIds] } }).lean();

  const counts = { total: allProducts.length };
  subIds.forEach(sid => {
    counts[sid] = allProducts.filter(p => p.category?.toString() === sid).length;
  });

  return {
    props: {
      category: JSON.parse(JSON.stringify(category)),
      subCategories: JSON.parse(JSON.stringify(subCategories)),
      products: JSON.parse(JSON.stringify(targetProducts)),
      activeSubId: subId,
      counts,
    },
  };
}