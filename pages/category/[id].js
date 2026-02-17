import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState } from 'react';
import Header from '@/components/Header';
import Center from '@/components/Center';
import ProductBox from '@/components/ProductBox';
import styled from 'styled-components';

// --- Styles ---
const PageWrapper = styled.div`
  background-color: #fff;
  min-height: 100vh;
  margin-top: 60px;
  padding: 20px 0;
  width: full;
`;

const TopBanner = styled.div`
  padding: 20px 0;
  margin-bottom: 40px;
`;

const Breadcrumb = styled.div`
  font-size: 0.9rem;
  color: "rgba(255, 255, 255, 0.85)";
  text-align: center;
  a {
    text-decoration: none;
    color: "rgba(255, 255, 255, 0.85)";
    &:hover { color: #000; }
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
    text-transform: uppercase;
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
  margin-bottom: 25px;
  h1 {
    font-size: 1.6rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 15px;
  }
  p {
    color: #666;
    line-height: 1.6;
    font-size: 0.95rem;
    max-width: 900px;
    strong { color: #000; }
  }
`;

const FilterBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
  padding: 12px 0;
  margin-bottom: 30px;
`;

const ViewIcons = styled.div`
  display: flex;
  gap: 15px;
  button {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1.3rem;
    color: #ccc;
    display: flex;
    align-items: center;
    &.active { color: #333; }
  }
`;

const SortWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  span { font-size: 0.9rem; color: #666; }
  select {
    padding: 6px 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    outline: none;
    background: #fff;
    cursor: pointer;
  }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 25px;
  @media (max-width: 1100px) { grid-template-columns: repeat(3, 1fr); }
  @media (max-width: 850px) { grid-template-columns: repeat(2, 1fr); }
  @media (max-width: 500px) { grid-template-columns: 1fr; }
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
      
      {/* Breadcrumb Section kima fel tsawra */}
      <TopBanner>
        <Center>
          <Breadcrumb>
         <Link href="/">Accueil</Link> / <Link href="/categories">Catégories</Link> / {category.name}         
          </Breadcrumb>
        </Center>
      </TopBanner>

      <Center>
        <CategoryContainer>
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

          <MainContent>
            <ContentHeader>
              <h1>{category.name}</h1>
              <p>
                Accompagnez la réussite scolaire avec nos livres parascolaires. 
                Révisions, exercices, méthodologie : de <strong>primaire</strong> au <strong>lycée</strong>. 
                Librairie El Mourouj, votre allié pour progresser à tout rythme.
              </p>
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
              <p style={{textAlign:'center', padding:'50px'}}>Aucun produit trouvé dans cette catégorie.</p>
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