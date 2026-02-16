"use client";

import Header from "@/components/Header";
import Center from "@/components/Center";
import styled from "styled-components";
import Link from "next/link";
import ProductBox from "@/components/ProductBox";

// --- Styled Components ---

const PageWrapper = styled.div`
  background-color: #fbfbfd;
  min-height: 100vh;
  padding-bottom: 80px;
`;

const CategorySection = styled.section`
  padding: 60px 0;
  border-bottom: 1px solid #e5e5e7;
  &:last-child { border-bottom: none; }
`;

const CategoryHeader = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 30px;
  padding: 0 5px;
`;

const SectionTitle = styled.h2`
  font-size: 2.2rem;
  font-weight: 700;
  color: #1d1d1f;
  margin: 0;
  letter-spacing: -0.5px;
`;

const ContentLayout = styled.div`
  display: flex;
  gap: 40px;
  
  @media screen and (max-width: 900px) {
    flex-direction: column; /* Terja3 fou9 b3adh-ha fel portable */
  }
`;

/* --- Sidebar lil Sub-Categories --- */
const Sidebar = styled.div`
  min-width: 200px;
  display: flex;
  flex-direction: column;
  gap: 15px;

  @media screen and (max-width: 900px) {
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 15px;
    border-bottom: 1px solid #eee;
    &::-webkit-scrollbar { display: none; }
  }
`;

const SubCatCard = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  padding: 10px;
  border-radius: 12px;
  transition: all 0.2s ease;
  background: white;
  border: 1px solid transparent;

  &:hover {
    background: #f5f5f7;
    border-color: #d2d2d7;
  }

  @media screen and (max-width: 900px) {
    min-width: 140px;
  }
`;

const ImageCircle = styled.div`
  width: 45px;
  height: 45px;
  border-radius: 50%;
  background: #f5f5f7;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
  img { width: 100%; height: 100%; object-fit: cover; }
  span { font-weight: 600; color: #0066cc; font-size: 1rem; }
`;

const SubCatName = styled.span`
  font-size: 0.9rem;
  color: #1d1d1f;
  font-weight: 500;
`;

/* --- Main Products Area --- */
const MainContent = styled.div`
  flex-grow: 1;
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 25px;
`;

const ShowMoreCard = styled(Link)`
  background: #ffffff;
  border-radius: 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: #0066cc;
  min-height: 200px;
  border: 1px solid #d2d2d7;
  transition: all 0.3s ease;
  span { font-weight: 600; margin-bottom: 10px; font-size: 0.9rem; }
  &:hover { background: #0066cc; color: white; border-color: #0066cc; }
`;

export default function CategoriesPage({ categoriesWithProducts = [] }) {
  return (
    <PageWrapper>
      <Header />
      <Center>
        <div style={{marginTop: '20px'}}>
          {categoriesWithProducts.map((cat) => (
            <CategorySection key={cat._id}>
              
              <CategoryHeader>
                <SectionTitle>{cat.name}</SectionTitle>
                <Link href={`/category/${cat._id}`} style={{color: '#0066cc', textDecoration: 'none'}}>Voir tout &rarr;</Link>
              </CategoryHeader>

              <ContentLayout>
                {/* Sidebar mta3 Sub-categories ala jnab */}
                {cat.subCategories && cat.subCategories.length > 0 && (
                  <Sidebar>
                    <p style={{fontSize: '0.8rem', color: '#86868b', fontWeight: 'bold', textTransform: 'uppercase'}}>Catégories</p>
                    {cat.subCategories.map(sub => (
                      <SubCatCard key={sub._id} href={`/category/${sub._id}`}>
                        <ImageCircle>
                          {sub.image ? (
                            <img src={sub.image} alt={sub.name} />
                          ) : (
                            <span>{sub.name[0]}</span>
                          )}
                        </ImageCircle>
                        <SubCatName>{sub.name}</SubCatName>
                      </SubCatCard>
                    ))}
                  </Sidebar>
                )}

                {/* Grid mta3 el produits bjnabha */}
                <MainContent>
                  <ProductsGrid>
                    {cat.products.map(product => (
                      <ProductBox key={product._id} {...product} />
                    ))}
                    
                    <ShowMoreCard href={`/category/${cat._id}`}>
                      <span>Voir plus de {cat.name}</span>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                      </svg>
                    </ShowMoreCard>
                  </ProductsGrid>
                </MainContent>
              </ContentLayout>

            </CategorySection>
          ))}
        </div>
      </Center>
    </PageWrapper>
  );
}

// (Keep getServerSideProps exactly as it is)
export async function getServerSideProps() {
    const { mongooseConnect } = require("@/lib/mongoose");
    const { Category } = require("@/models/Category");
    const { Product } = require("@/models/Product");

    await mongooseConnect();
    
    const mainCategories = await Category.find({parent: null});
    const categoriesWithProducts = [];

    for (const cat of mainCategories) {
        const subCats = await Category.find({parent: cat._id});
        const allIds = [cat._id, ...subCats.map(s => s._id)];

        const products = await Product.find({ category: {$in: allIds} }, null, { 
            limit: 4, 
            sort: { '_id': -1 } 
        });

        if (products.length > 0) {
            categoriesWithProducts.push({
                _id: cat._id.toString(),
                name: cat.name,
                subCategories: JSON.parse(JSON.stringify(subCats)),
                products: JSON.parse(JSON.stringify(products)),
            });
        }
    }

    return { 
      props: { 
        categoriesWithProducts: JSON.parse(JSON.stringify(categoriesWithProducts)) 
      } 
    };
}