import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Center from '@/components/Center';
import ProductBox from '@/components/ProductBox';
import styled from 'styled-components';

// --- Styles avec adaptation mobile ---
const PageWrapper = styled.div`
  background-color: #f5f5f7;
  min-height: 100vh;
  margin-top: 60px;
  padding: 20px 0;
`;

const CategoryContainer = styled.div`
  display: flex;
  gap: 30px;
  margin-top: 30px;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 15px;
  }
`;

// --- Sidebar sans box ---
const Sidebar = styled.aside`
  flex: 0 0 280px;
  padding: 20px 0;          /* suppression du fond, bordure, ombre */
  align-self: start;

  @media (max-width: 768px) {
    flex: auto;
    width: 100%;
    padding: 15px 0;
  }
`;

const SidebarHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  cursor: pointer;

  h3 {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 600;
    color: #1d1d1f;
  }

  @media (min-width: 769px) {
    cursor: default;
    .toggle-icon {
      display: none;
    }
  }
`;

const SubCategoryList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: ${({ $isOpen }) => ($isOpen ? 'block' : 'none')};

  @media (min-width: 769px) {
    display: block !important;
  }
`;

// Items de sous-catégorie sans fond, seulement un indicateur de couleur pour l'actif
const SubCategoryItem = styled.li`
  margin-bottom: 8px;

  a {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;          /* moins de padding pour un look plus léger */
    border-radius: 8px;          /* un léger arrondi mais sans fond */
    color: ${({ active }) => (active ? '#007bff' : '#333')};
    font-weight: ${({ active }) => (active ? '600' : '400')};
    text-decoration: none;
    transition: all 0.2s;

    &:hover {
      color: #007bff;
      background-color: rgba(0,123,255,0.05); /* très léger au survol seulement */
    }

    .count {
      margin-left: auto;
      background: #e9ecef;        /* fond léger pour le compteur */
      padding: 2px 8px;
      border-radius: 20px;
      font-size: 0.75rem;
      color: #495057;
      font-weight: 500;
    }
  }
`;

// --- Contenu principal ---
const MainContent = styled.main`
  flex: 1;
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
    &:hover {
      text-decoration: underline;
    }
  }
`;

const CategoryTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 800;
  margin: 0 0 10px 0;
  color: #1d1d1f;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const CategoryDescription = styled.p`
  color: #6c757d;
  margin-bottom: 20px;
  font-size: 1rem;
  line-height: 1.5;
`;

const SortBar = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 25px;

  label {
    margin-right: 10px;
    font-weight: 500;
    color: #555;
  }

  select {
    padding: 10px 20px;
    border: 1px solid #dee2e6;
    border-radius: 30px;
    background: white;
    cursor: pointer;
    font-size: 0.95rem;
    outline: none;
    transition: border 0.2s;

    &:hover, &:focus {
      border-color: #007bff;
    }
  }

  @media (max-width: 768px) {
    justify-content: space-between;
    select {
      flex: 1;
      margin-left: 10px;
    }
  }
`;

// --- Produits en flexbox (flex-direction: row par défaut) ---
const ProductsGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 25px;

  & > * {
    flex: 0 0 auto;
    width: 240px;                 /* largeur fixe pour chaque produit */
  }

  @media (max-width: 480px) {
    & > * {
      width: 100%;                /* pleine largeur sur mobile */
    }
  }
`;

const NoProducts = styled.p`
  text-align: center;
  color: #6c757d;
  font-size: 1.2rem;
  padding: 50px 0;
`;

// --- Composant principal ---
export default function CategoryPage({ category, subCategories, products, activeSubId }) {
  const router = useRouter();
  const [sort, setSort] = useState('default');
  const [sidebarOpen, setSidebarOpen] = useState(false); // pour mobile

  // Tri des produits (identique)
  const sortedProducts = [...products];
  if (sort === 'priceAsc') {
    sortedProducts.sort((a, b) => a.price - b.price);
  } else if (sort === 'priceDesc') {
    sortedProducts.sort((a, b) => b.price - a.price);
  } else if (sort === 'nameAsc') {
    sortedProducts.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === 'nameDesc') {
    sortedProducts.sort((a, b) => b.title.localeCompare(a.title));
  }

  // Comptage des produits par sous-catégorie
  const getProductCount = (subId) => {
    if (!subId) return products.length;
    return products.filter(p => p.category?.toString() === subId).length;
  };

  return (
    <PageWrapper>
      <Header />
      <Center>
        <CategoryContainer>
          {/* Sidebar sans box */}
          <Sidebar>
            <SidebarHeader onClick={() => setSidebarOpen(!sidebarOpen)}>
              <h3>Sous-catégories</h3>
              <span className="toggle-icon">
                {sidebarOpen ? '▲' : '▼'}
              </span>
            </SidebarHeader>
            <SubCategoryList $isOpen={sidebarOpen}>
              <SubCategoryItem active={!activeSubId}>
                <Link href={`/category/${category._id}`}>
                  <span>Tous les produits</span>
                  <span className="count">{getProductCount(null)}</span>
                </Link>
              </SubCategoryItem>
              {subCategories.map((sub) => (
                <SubCategoryItem key={sub._id} active={activeSubId === sub._id}>
                  <Link href={`/category/${category._id}?sub=${sub._id}`}>
                    {sub.image && <img src={sub.image} alt="" width="24" height="24" style={{ borderRadius: '4px' }} />}
                    <span>{sub.name}</span>
                    <span className="count">{getProductCount(sub._id)}</span>
                  </Link>
                </SubCategoryItem>
              ))}
            </SubCategoryList>
          </Sidebar>

          {/* Contenu principal */}
          <MainContent>
            <CategoryHeader>
              <Breadcrumb>
                <Link href="/">Accueil</Link> / <Link href="/categories">Categories</Link> / {category.name}
              </Breadcrumb>
              <CategoryTitle>{category.name}</CategoryTitle>
              {category.description && (
                <CategoryDescription>{category.description}</CategoryDescription>
              )}
            </CategoryHeader>

            <SortBar>
              <label htmlFor="sort">Trier par :</label>
              <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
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
              <NoProducts>Aucun produit dans cette catégorie pour le moment.</NoProducts>
            )}
          </MainContent>
        </CategoryContainer>
      </Center>
    </PageWrapper>
  );
}

// --- getServerSideProps inchangé ---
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