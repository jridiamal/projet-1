import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState } from 'react';
import Header from '@/components/Header';
import Center from '@/components/Center';
import ProductBox from '@/components/ProductBox';
import styled, { keyframes } from 'styled-components';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const PageWrapper = styled.div`
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
  margin-top: 70px;
  padding: 20px 0 100px 0;
  width: 100%;
  animation: ${fadeIn} 0.6s ease-out;
`;

const TopBanner = styled.div`
  padding: 30px 0 20px;
  margin-bottom: 30px;
  background: rgba(255,255,255,0.7);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
`;

const Breadcrumb = styled.div`
  font-size: 1rem;
  color: #5542F6;
  text-align: center;
  a {
    text-decoration: none;
    color: #5542F6;
    transition: color 0.3s ease;
    &:hover { color: #000; }
  }
  span { margin: 0 8px; }
`;

const CategoryContainer = styled.div`
  display: flex;
  gap: 50px;
  align-items: flex-start;
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 30px;
  }
`;

const Sidebar = styled.aside`
  flex: 0 0 240px;
  background: rgba(255,255,255,0.6);
  backdrop-filter: blur(8px);
  padding: 20px;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
  h2 {
    font-size: 1.3rem;
    text-transform: uppercase;
    border-bottom: 2px solid #5542F6;
    padding-bottom: 15px;
    margin-bottom: 20px;
    font-weight: 700;
    letter-spacing: 1px;
    color: #222;
  }
  @media (max-width: 768px) {
    width: 100%;
  }
`;

const SubCategoryList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const SubCategoryItem = styled.li`
  margin-bottom: 15px;
  a {
    text-decoration: none;
    color: ${props => props.active ? '#000' : '#555'};
    font-weight: ${props => props.active ? '700' : '400'};
    font-size: 1rem;
    transition: all 0.3s ease;
    display: inline-block;
    padding: 5px 0;
    position: relative;
    &:after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: ${props => props.active ? '100%' : '0'};
      height: 2px;
      background: #5542F6;
      transition: width 0.3s ease;
    }
    &:hover {
      color: #5542F6;
      &:after { width: 100%; }
    }
  }
`;

const MainContent = styled.main`
  flex: 1;
  animation: ${fadeIn} 0.8s ease-out;
`;

const ContentHeader = styled.div`
  margin-bottom: 30px;
  h1 {
    font-size: 2.2rem;
    text-transform: uppercase;
    letter-spacing: 2px;
    margin-bottom: 15px;
    font-weight: 800;
    background: linear-gradient(135deg, #5542F6, #b341f6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  p {
    color: #444;
    line-height: 1.7;
    font-size: 1rem;
    max-width: 900px;
    background: rgba(255,255,255,0.5);
    padding: 15px 20px;
    border-radius: 10px;
    backdrop-filter: blur(5px);
    strong { color: #5542F6; }
  }
`;

const FilterBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 15px 25px;
  border-radius: 50px;
  box-shadow: 0 5px 20px rgba(0,0,0,0.03);
  margin-bottom: 40px;
  transition: box-shadow 0.3s ease;
  &:hover { box-shadow: 0 10px 30px rgba(85,66,246,0.1); }
`;

const ViewIcons = styled.div`
  display: flex;
  gap: 20px;
  button {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1.5rem;
    color: #ccc;
    display: flex;
    align-items: center;
    transition: all 0.3s ease;
    &.active { color: #5542F6; transform: scale(1.2); }
    &:hover:not(.active) { color: #999; }
  }
`;

const SortWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  span { font-size: 0.95rem; color: #666; font-weight: 500; }
  select {
    padding: 8px 20px;
    border: 2px solid #eee;
    border-radius: 30px;
    outline: none;
    background: white;
    cursor: pointer;
    font-size: 0.95rem;
    transition: all 0.3s ease;
    &:hover { border-color: #5542F6; }
    &:focus { border-color: #5542F6; box-shadow: 0 0 0 3px rgba(85,66,246,0.1); }
  }
`;

const ProductsGrid = styled.div`
  display: grid;
  align-items: stretch;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px;
  animation: ${fadeIn} 0.6s ease-out;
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
      
      <TopBanner>
        <Center>
          <Breadcrumb>
            <Link href="/">Accueil</Link> <span>/</span> <Link href="/categories">Catégories</Link> <span>/</span> {category.name}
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
                    {sub.name} {counts[sub._id] ? `(${counts[sub._id]})` : ''}
                  </Link>
                </SubCategoryItem>
              ))}
            </SubCategoryList>
          </Sidebar>

          <MainContent>
            <ContentHeader>
              <h1>{category.name}</h1>
              <p>
                {category.description ? category.description : "Bienvenue dans notre boutique. Découvrez une sélection unique de produits soigneusement choisis pour vous."}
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
              <p style={{textAlign:'center', padding:'60px', fontSize:'1.2rem', color:'#888', background:'rgba(255,255,255,0.5)', borderRadius:'20px', backdropFilter:'blur(5px)'}}>
                Aucun produit trouvé dans cette catégorie.
              </p>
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