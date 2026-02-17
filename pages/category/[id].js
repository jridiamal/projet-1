import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState } from 'react';
import Header from '@/components/Header';
import Center from '@/components/Center';
import ProductBox from '@/components/ProductBox';
import styled from 'styled-components';

// --- Styles ---
const PageWrapper = styled.div`
  background-color: #fff; /* Alwen fat7a kima tsawra */
  min-height: 100vh;
  padding-bottom: 100px;
`;

const TopBanner = styled.div`
  background-color: #fce4ec; /* Lawn pink kima fel site */
  padding: 40px 0;
  margin-bottom: 30px;
  text-align: center;
`;

const Breadcrumb = styled.div`
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 10px;
  a {
    text-decoration: none;
    color: #333;
    &:hover { color: #e91e63; }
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
  flex: 0 0 220px;
  h2 {
    font-size: 1.1rem;
    border-bottom: 1px solid #eee;
    padding-bottom: 10px;
    margin-bottom: 15px;
    font-weight: 600;
  }
`;

const SubCategoryList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const SubCategoryItem = styled.li`
  margin-bottom: 12px;
  a {
    text-decoration: none;
    color: ${props => props.active ? '#000' : '#555'};
    font-weight: ${props => props.active ? '700' : '400'};
    font-size: 0.95rem;
    transition: 0.2s;
    &:hover { color: #000; }
  }
`;

const MainContent = styled.main`
  flex: 1;
`;

const ContentHeader = styled.div`
  margin-bottom: 20px;
  h1 {
    font-size: 1.5rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 15px;
  }
  p {
    color: #666;
    line-height: 1.5;
    font-size: 0.9rem;
    max-width: 800px;
  }
`;

const FilterBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
  padding: 10px 0;
  margin-bottom: 30px;
  background: #fcfcfc;
`;

const ViewIcons = styled.div`
  display: flex;
  gap: 10px;
  button {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1.2rem;
    color: #ccc;
    &.active { color: #333; }
  }
`;

const SortWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  span { font-size: 0.85rem; color: #666; }
  select {
    padding: 5px 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
    outline: none;
  }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr); /* 4 produits kima fel tsawra */
  gap: 20px;
  @media (max-width: 1024px) { grid-template-columns: repeat(3, 1fr); }
  @media (max-width: 768px) { grid-template-columns: repeat(2, 1fr); }
`;

export default function CategoryPage({ category, subCategories, products, activeSubId, counts }) {
  const [sort, setSort] = useState('default');
  const [view, setView] = useState('grid');

  const sortedProducts = [...products];
  if (sort === 'priceAsc') sortedProducts.sort((a, b) => a.price - b.price);
  else if (sort === 'priceDesc') sortedProducts.sort((a, b) => b.price - a.price);

  return (
    <PageWrapper>
      <Header />
      
      {/* Banner kima fel photo */}
      <TopBanner>
        <Center>
          <Breadcrumb>
            <Link href="/">Accueil</Link> / Parascolaires
          </Breadcrumb>
        </Center>
      </TopBanner>

      <Center>
        <CategoryContainer>
          {/* Sidebar ala jnab */}
          <Sidebar>
            <h2>{category.name}</h2>
            <SubCategoryList>
              {subCategories.map((sub) => (
                <SubCategoryItem key={sub._id} active={activeSubId === sub._id}>
                  <Link href={`/category/${category._id}?sub=${sub._id}`}>
                    {sub.name}
                  </Link>
                </SubCategoryItem>
              ))}
            </SubCategoryList>
          </Sidebar>

          {/* Content principal */}
          <MainContent>
            <ContentHeader>
              <h1>{category.name}</h1>
              <p>Accompagnez la réussite scolaire avec nos livres parascolaires. Révisions, exercices, méthodologie : de <strong>primaire</strong> au <strong>lycée</strong>.</p>
            </ContentHeader>

            <FilterBar>
              <ViewIcons>
                <button className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')}>⠿</button>
                <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>☰</button>
              </ViewIcons>
              
              <SortWrapper>
                <span>Trier par :</span>
                <select value={sort} onChange={e => setSort(e.target.value)}>
                  <option value="default">Sélectionner</option>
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
              <p>Aucun produit trouvé.</p>
            )}
          </MainContent>
        </CategoryContainer>
      </Center>
    </PageWrapper>
  );
}

// ... El getServerSideProps tkhalliha kima hia bedhabt ma tbadalch fiha ...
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