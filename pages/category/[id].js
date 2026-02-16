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

// --- Sidebar des sous-catégories ---
const Sidebar = styled.aside`
  flex: 0 0 280px;
  background: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.05);
  align-self: start;
  transition: all 0.3s ease;

  @media (max-width: 768px) {
    flex: auto;
    width: 100%;
    padding: 15px;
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

const SubCategoryItem = styled.li`
  margin-bottom: 8px;

  a {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 15px;
    border-radius: 12px;
    background: ${({ active }) => (active ? '#007bff' : '#f8f9fa')};
    color: ${({ active }) => (active ? 'white' : '#333')};
    text-decoration: none;
    font-weight: 500;
    transition: all 0.2s;

    &:hover {
      background: ${({ active }) => (active ? '#007bff' : '#e9ecef')};
      transform: translateX(5px);
    }

    .count {
      margin-left: auto;
      background: ${({ active }) => (active ? 'rgba(255,255,255,0.2)' : '#ddd')};
      padding: 2px 8px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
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

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 25px;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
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

  // Gestion du tri (ici simple tri côté client, mais vous pouvez faire une requête serveur)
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

  // Compter les produits par sous-catégorie (pour affichage)
  // Note: ces données pourraient être fournies par le serveur pour éviter de recompter
  const getProductCount = (subId) => {
    if (!subId) return products.length; // pour "Tous les produits"
    return products.filter(p => p.category?.toString() === subId).length;
  };

  return (
    <PageWrapper>
      <Header />
      <Center>
        <CategoryContainer>
          {/* Sidebar */}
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
                    {/* Si vous avez une image pour la sous-catégorie, vous pouvez l'afficher ici */}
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

// --- getServerSideProps (identique à avant, mais on peut ajouter le comptage si besoin) ---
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

  // Optionnel : pour chaque sous-catégorie, on pourrait compter les produits
  // Mais on le fait côté client dans cet exemple (simplicité)

  return {
    props: {
      category: JSON.parse(JSON.stringify(category)),
      subCategories: JSON.parse(JSON.stringify(subCategories)),
      products: JSON.parse(JSON.stringify(products)),
      activeSubId: subId || null,
    },
  };
}