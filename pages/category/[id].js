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
  padding: 20px 0;
`;

const CategoryContainer = styled.div`
  display: flex;
  flex-direction: row; /* Dima row fel PC */
  gap: 30px;
  margin-top: 30px;
  align-items: flex-start;

  @media (max-width: 768px) {
    flex-direction: column; /* Twalli vertical ken fel mobile */
    gap: 15px;
  }
`;

const Sidebar = styled.aside`
  flex: 0 0 250px; /* Largeur fixe lel sidebar */
  position: sticky;
  top: 80px; /* Tab9a tab3a fiki ki ta3mel scroll */
  
  @media (max-width: 768px) {
    flex: auto;
    width: 100%;
    position: static;
  }
`;

const SidebarHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  
  h3 {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 600;
    color: #1d1d1f;
  }

  @media (min-width: 769px) {
    .toggle-icon {
      display: none;
    }
  }
`;

const SubCategoryList = styled.ul`
  list-style: none;
  left: -10px;
  padding: 0;
  margin: 0;
  display: ${({ $isOpen }) => ($isOpen ? 'block' : 'none')};

  @media (min-width: 769px) {
    display: block !important;
  }
`;

const SubCategoryItem = styled.li`
  margin-bottom: 8px;

  a {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    border-radius: 8px;
    color: ${({ active }) => (active ? '#007bff' : '#333')};
    background-color: ${({ active }) => (active ? 'rgba(0, 123, 255, 0.08)' : 'transparent')};
    font-weight: ${({ active }) => (active ? '600' : '400')};
    text-decoration: none;
    transition: all 0.2s ease;

    &:hover {
      color: #007bff;
      background-color: rgba(0, 123, 255, 0.05);
    }

    .count {
      margin-left: auto;
      background: #e9ecef;
      padding: 2px 8px;
      border-radius: 20px;
      font-size: 0.75rem;
      color: #495057;
    }
  }
`;

const MainContent = styled.main`
  flex: 1; /* Hethia el mouhemma bech ya5ou el reste mta3 el l'espace */
  display: flex;
  flex-direction: column;
`;

const CategoryHeader = styled.div`
  margin-bottom: 25px;
`;

const Breadcrumb = styled.div`
  font-size: 0.9rem;
  color: #6c757d;
  margin-bottom: 10px;
  a {
    color: #007bff;
    text-decoration: none;
  }
`;

const CategoryTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 800;
  margin: 0;
  color: #1d1d1f;
`;

const SortBar = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 25px;

  select {
    padding: 8px 15px;
    border: 1px solid #ddd;
    border-radius: 20px;
    outline: none;
  }
`;

// Houni raba3na el produits fel PC
const ProductsGrid = styled.div`
  display: flex;
  flex-wrap: wrap; /* Ykhallihom yjou ba7dha b3adh'hom */
  flex-direction: row; /* Hia row par défaut ama n'akdouha */
  gap: 20px;

  /* Style mta3 el ProductBox (ken mouch réglé fi westou) */
  & > * {
    flex: 0 0 calc(33.33% - 14px); /* 3 produits par ligne fel PC */
    min-width: 200px;
  }

  @media (max-width: 1024px) {
    & > * {
      flex: 0 0 calc(50% - 10px); /* 2 produits par ligne fel tablette */
    }
  }

  @media (max-width: 600px) {
    & > * {
      flex: 0 0 100%; /* 1 produit par ligne fel mobile */
    }
  }
`;

const NoProducts = styled.p`
  text-align: center;
  color: #6c757d;
  padding: 50px 0;
`;

export default function CategoryPage({
  category,
  subCategories,
  products,
  activeSubId,
  counts,
}) {
  const [sort, setSort] = useState('default');
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
          <Sidebar>
            <SidebarHeader onClick={() => setSidebarOpen(!sidebarOpen)}>
              <h3>Sous-catégories</h3>
              <span className="toggle-icon">{sidebarOpen ? '▲' : '▼'}</span>
            </SidebarHeader>
            <SubCategoryList $isOpen={sidebarOpen}>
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
                      <img src={sub.image} alt="" width="24" height="24" style={{ borderRadius: '4px' }} />
                    )}
                    <span>{sub.name}</span>
                    <span className="count">{counts[sub._id] || 0}</span>
                  </Link>
                </SubCategoryItem>
              ))}
            </SubCategoryList>
          </Sidebar>

          <MainContent>
            <CategoryHeader>
              <Breadcrumb>
                <Link href="/">Accueil</Link> / <Link href="/categories">Catégories</Link> / {category.name}
              </Breadcrumb>
              <CategoryTitle>{category.name}</CategoryTitle>
            </CategoryHeader>

            <SortBar>
              <label>Trier par : </label>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="default">Par défaut</option>
                <option value="priceAsc">Prix croissant</option>
                <option value="priceDesc">Prix décroissant</option>
                <option value="nameAsc">Nom A-Z</option>
                <option value="nameDesc">Nom Z-A</option>
              </select>
            </SortBar>

            {sortedProducts.length > 0 ? (
              <ProductsGrid>
                {sortedProducts.map((product) => (
                  <ProductBox key={product._id} {...product} />
                ))}
              </ProductsGrid>
            ) : (
              <NoProducts>Aucun produit trouvé.</NoProducts>
            )}
          </MainContent>
        </CategoryContainer>
      </Center>
    </PageWrapper>
  );
}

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
    counts[sid] = allProducts.filter(p => p.category.toString() === sid).length;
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