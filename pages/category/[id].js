import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState } from 'react';
import Header from '@/components/Header';
import Center from '@/components/Center';
import ProductBox from '@/components/ProductBox';
import styled from 'styled-components';

// --- Styles (design épuré, sans box, produits en flex) ---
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

// Sidebar sans aucun fond, bordure ou ombre
const Sidebar = styled.aside`
  flex: 0 0 280px;
  padding: 20px 0;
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
  left:4px
  display: ${({ $isOpen }) => ($isOpen ? 'block' : 'none')};

  @media (min-width: 769px) {
    display: block !important;
  }
`;

// Item sans fond, seulement un changement de couleur pour l'actif
const SubCategoryItem = styled.li`
  margin-bottom: 8px;

  a {
    display: flex;
    align-items: center;
    
    gap: 10px;
    padding: 8px 12px;
    border-radius: 8px;
    color: ${({ active }) => (active ? '#007bff' : '#333')};
    font-weight: ${({ active }) => (active ? '600' : '400')};
    text-decoration: none;
    transition: all 0.2s;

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
      font-weight: 500;
    }
  }
`;

// Contenu principal
const MainContent = styled.main`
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

    &:hover,
    &:focus {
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

// Grille de produits en flexbox (les uns à côté des autres)
const ProductsGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 25px;

  & > * {
    flex: 0 0 auto;
    width: 240px; // Ajustez selon la largeur souhaitée
  }

  @media (max-width: 480px) {
    & > * {
      width: 100%;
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
export default function CategoryPage({
  category,
  subCategories,
  products,
  activeSubId,
  counts,
}) {
  const router = useRouter();
  const [sort, setSort] = useState('default');
  const [sidebarOpen, setSidebarOpen] = useState(false); // pour mobile

  // Tri des produits (côté client)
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

  return (
    <PageWrapper>
      <Header />
      <Center>
        <CategoryContainer>
          {/* Sidebar des sous-catégories */}
          <Sidebar>
            <SidebarHeader onClick={() => setSidebarOpen(!sidebarOpen)}>
              <h3>Sous-catégories</h3>
              <span className="toggle-icon">
                {sidebarOpen ? '▲' : '▼'}
              </span>
            </SidebarHeader>
            <SubCategoryList $isOpen={sidebarOpen}>
              {/* Lien "Tous les produits" */}
              <SubCategoryItem active={!activeSubId}>
                <Link href={`/category/${category._id}`}>
                  <span>Tous les produits</span>
                  <span className="count">{counts.total}</span>
                </Link>
              </SubCategoryItem>

              {/* Liste des sous-catégories */}
              {subCategories.map((sub) => (
                <SubCategoryItem key={sub._id} active={activeSubId === sub._id}>
                  <Link href={`/category/${category._id}?sub=${sub._id}`}>
                    {sub.image && (
                      <img
                        src={sub.image}
                        alt=""
                        width="24"
                        height="24"
                        style={{ borderRadius: '4px' }}
                      />
                    )}
                    <span>{sub.name}</span>
                    <span className="count">{counts[sub._id] || 0}</span>
                  </Link>
                </SubCategoryItem>
              ))}
            </SubCategoryList>
          </Sidebar>

          {/* Contenu principal */}
          <MainContent>
            <CategoryHeader>
              <Breadcrumb>
                <Link href="/">Accueil</Link> /{' '}
                <Link href="/categories">Catégories</Link> / {category.name}
              </Breadcrumb>
              <CategoryTitle>{category.name}</CategoryTitle>
              {category.description && (
                <CategoryDescription>{category.description}</CategoryDescription>
              )}
            </CategoryHeader>

            <SortBar>
              <label htmlFor="sort">Trier par :</label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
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

// --- Récupération des données côté serveur ---
export async function getServerSideProps(context) {
  const { mongooseConnect } = require('@/lib/mongoose');
  const { Category } = require('@/models/Category');
  const { Product } = require('@/models/Product');

  await mongooseConnect();

  const { id } = context.query;
  const subId = context.query.sub || null;

  // Récupérer la catégorie principale
  const category = await Category.findById(id).lean();
  if (!category) return { notFound: true };

  // Récupérer les sous-catégories directes
  const subCategories = await Category.find({ parent: id }).lean();
  const subIds = subCategories.map((s) => s._id.toString());

  // Définir le filtre produits en fonction de la sous-catégorie active
  let productFilter = {};
  if (subId && subIds.includes(subId)) {
    // Une sous-catégorie spécifique est sélectionnée
    productFilter = { category: subId };
  } else {
    // Aucune sous-catégorie sélectionnée → tous les produits de la catégorie parente et de ses sous-catégories
    productFilter = { category: { $in: [id, ...subIds] } };
  }

  // Récupérer les produits à afficher (selon le filtre)
  const targetProducts = await Product.find(productFilter)
    .sort({ createdAt: -1 })
    .lean();

  // Calculer les compteurs pour la sidebar (tous les produits de la catégorie, y compris sous-catégories)
  const allProducts = await Product.find({
    category: { $in: [id, ...subIds] },
  }).lean();

  const counts = { total: 0 };
  allProducts.forEach((p) => {
    const catId = p.category?.toString();
    // Incrémenter le total
    counts.total = (counts.total || 0) + 1;
    // Si c'est une sous-catégorie, incrémenter son compteur
    if (subIds.includes(catId)) {
      counts[catId] = (counts[catId] || 0) + 1;
    }
  });

  return {
    props: {
      category: JSON.parse(JSON.stringify(category)),
      subCategories: JSON.parse(JSON.stringify(subCategories)),
      products: JSON.parse(JSON.stringify(targetProducts)),
      activeSubId: subId || null,
      counts, // ex: { total: 12, 'subCatId1': 5, 'subCatId2': 7 }
    },
  };
}