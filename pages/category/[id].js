// pages/category/[id].js
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState } from 'react';
import Header from '@/components/Header';
import Center from '@/components/Center';
import ProductBox from '@/components/ProductBox';
import styled from 'styled-components';

// --- Styles adaptés de votre image ---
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
`;

const Sidebar = styled.aside`
  flex: 0 0 250px;
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  align-self: start;
`;

const SubCategoryList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const SubCategoryItem = styled.li`
  margin-bottom: 10px;
  a {
    display: block;
    padding: 10px 15px;
    border-radius: 8px;
    background: ${({ active }) => (active ? '#007bff' : '#f8f9fa')};
    color: ${({ active }) => (active ? 'white' : '#333')};
    text-decoration: none;
    font-weight: 500;
    transition: all 0.2s;
    &:hover {
      background: ${({ active }) => (active ? '#007bff' : '#e9ecef')};
    }
  }
`;

const MainContent = styled.main`
  flex: 1;
`;

const CategoryHeader = styled.div`
  margin-bottom: 30px;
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
`;

const CategoryDescription = styled.p`
  color: #6c757d;
  margin-bottom: 20px;
`;

const SortBar = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 25px;
  label {
    margin-right: 10px;
    font-weight: 500;
  }
  select {
    padding: 8px 15px;
    border: 1px solid #dee2e6;
    border-radius: 8px;
    background: white;
    cursor: pointer;
  }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 25px;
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

  // Fonction pour changer le tri (à adapter selon votre logique)
  const handleSortChange = (e) => {
    const value = e.target.value;
    setSort(value);
    // Vous pouvez re-trier les produits côté client ou faire une nouvelle requête
    // Ici on se contente de changer l'état local, mais vous pouvez router.push avec un paramètre de tri
  };

  // Détermine la sous-catégorie active pour le style
  const activeSub = activeSubId || null;

  return (
    <PageWrapper>
      <Header />
      <Center>
        <CategoryContainer>
          {/* Sidebar des sous-catégories */}
          <Sidebar>
            <h3 style={{ marginTop: 0, marginBottom: '20px' }}>Sous-catégories</h3>
            <SubCategoryList>
              {/* Option "Tous les produits" (catégorie principale) */}
              <SubCategoryItem active={!activeSub}>
                <Link href={`/category/${category._id}`}>
                  Tous les produits
                </Link>
              </SubCategoryItem>
              {subCategories.map((sub) => (
                <SubCategoryItem key={sub._id} active={activeSub === sub._id}>
                  <Link href={`/category/${category._id}?sub=${sub._id}`}>
                    {sub.name}
                  </Link>
                </SubCategoryItem>
              ))}
            </SubCategoryList>
          </Sidebar>

          {/* Contenu principal */}
          <MainContent>
            <CategoryHeader>
              <Breadcrumb>
                <Link href="/">Accueil</Link> / <Link href="/categories">Beaux Arts</Link> / {category.name}
              </Breadcrumb>
              <CategoryTitle>{category.name}</CategoryTitle>
              {category.description && (
                <CategoryDescription>{category.description}</CategoryDescription>
              )}
            </CategoryHeader>

            {/* Barre de tri */}
            <SortBar>
              <label htmlFor="sort">Trier par :</label>
              <select id="sort" value={sort} onChange={handleSortChange}>
                <option value="default">Par défaut</option>
                <option value="priceAsc">Prix croissant</option>
                <option value="priceDesc">Prix décroissant</option>
                <option value="nameAsc">Nom A-Z</option>
                <option value="nameDesc">Nom Z-A</option>
              </select>
            </SortBar>

            {/* Grille des produits */}
            {products.length > 0 ? (
              <ProductsGrid>
                {products.map((product) => (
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

  const { id } = context.query;       // id de la catégorie principale
  const subId = context.query.sub || null;  // sous-catégorie sélectionnée (optionnel)

  // Récupérer la catégorie principale
  const category = await Category.findById(id).lean();

  if (!category) {
    return { notFound: true };
  }

  // Récupérer les sous-catégories (celles dont le parent est l'id courant)
  const subCategories = await Category.find({ parent: id }).lean();

  // Déterminer l'ID de la catégorie pour laquelle on veut les produits
  let targetCategoryId = id;
  if (subId && subCategories.some(sub => sub._id.toString() === subId)) {
    targetCategoryId = subId;
  }

  // Récupérer les produits de cette catégorie (tri par défaut : date de création décroissante)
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