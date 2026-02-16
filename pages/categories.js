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
  padding: 50px 0 20px 0;
  border-bottom: 1px solid #e5e5e7;
  &:last-child { border-bottom: none; }
`;

const CategoryHeader = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 15px;
  padding: 0 5px;
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  font-weight: 700;
  color: #1d1d1f;
  margin: 0;
  letter-spacing: -0.5px;
  @media screen and (max-width: 768px) { font-size: 1.5rem; }
`;

const ShowAllLink = styled(Link)`
  color: #0066cc;
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  &:hover { text-decoration: underline; }
`;

/* --- القسم الجديد للـ Sub-Categories المودرن --- */
const SubCatWrapper = styled.div`
  display: flex;
  gap: 20px;
  overflow-x: auto;
  padding: 15px 5px 30px 5px;
  margin-bottom: 10px;
  &::-webkit-scrollbar { display: none; } /* إخفاء السكرول بار */
  -ms-overflow-style: none;
  scrollbar-width: none;
`;

const SubCatCard = styled(Link)`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  min-width: 85px;
  transition: all 0.3s ease;
  &:hover { transform: translateY(-5px); }
`;

const ImageCircle = styled.div`
  width: 75px;
  height: 75px;
  border-radius: 50%;
  background: #ffffff;
  border: 1px solid #d2d2d7;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  img { width: 100%; height: 100%; object-fit: cover; }
  span { font-weight: 600; color: #0066cc; font-size: 1.4rem; }
  
  @media screen and (max-width: 768px) {
    width: 65px; height: 65px;
  }
`;

const SubCatName = styled.span`
  font-size: 0.85rem;
  color: #1d1d1f;
  font-weight: 500;
  text-align: center;
  white-space: nowrap;
`;

/* --- شبكة المنتجات --- */
const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
  @media screen and (max-width: 768px) {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    gap: 15px;
    padding-bottom: 15px;
    &::-webkit-scrollbar { display: none; }
  }
`;

const ProductWrapper = styled.div`
  @media screen and (max-width: 768px) {
    min-width: 250px;
    scroll-snap-align: start;
  }
`;

const ShowMoreCard = styled(Link)`
  background: #f5f5f7;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: #1d1d1f;
  min-height: 300px;
  border: 1px dashed #d2d2d7;
  transition: all 0.3s ease;
  span { font-weight: 600; margin-bottom: 10px; }
  &:hover { background: #e8e8ed; border-color: #86868b; }
  
  @media screen and (max-width: 768px) {
    min-width: 180px;
  }
`;

// --- Main Component ---
export default function CategoriesPage({ categoriesWithProducts = [] }) {
  return (
    <PageWrapper>
      <Header />
      <Center>
        <div style={{marginTop: '40px'}}>
          {categoriesWithProducts.map((cat) => (
            <CategorySection key={cat._id}>
              
              <CategoryHeader>
                <SectionTitle>{cat.name}</SectionTitle>
                <ShowAllLink href={`/category/${cat._id}`}>Voir tout &rarr;</ShowAllLink>
              </CategoryHeader>

              {/* رندرة الأصناف الفرعية (Sub-categories) */}
              {cat.subCategories && cat.subCategories.length > 0 && (
                <SubCatWrapper>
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
                </SubCatWrapper>
              )}

              <ProductsGrid>
                {cat.products.map(product => (
                  <ProductWrapper key={product._id}>
                    <ProductBox {...product} />
                  </ProductWrapper>
                ))}
                
                <ShowMoreCard href={`/category/${cat._id}`}>
                  <span>Explore All</span>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 8 16 12 12 16"></polyline>
                    <line x1="8" y1="12" x2="16" y2="12"></line>
                  </svg>
                </ShowMoreCard>
              </ProductsGrid>

            </CategorySection>
          ))}
        </div>
      </Center>
    </PageWrapper>
  );
}

// --- Server Side Data Fetching ---
export async function getServerSideProps() {
    const { mongooseConnect } = require("@/lib/mongoose");
    const { Category } = require("@/models/Category");
    const { Product } = require("@/models/Product");

    await mongooseConnect();
    
    // نجيب فقط الأصناف الرئيسية (لي ما عندهاش Parent)
    const mainCategories = await Category.find({parent: null});
    const categoriesWithProducts = [];

    for (const cat of mainCategories) {
        // نجيب الأصناف الفرعية لهذا الصنف
        const subCats = await Category.find({parent: cat._id});
        const allIds = [cat._id, ...subCats.map(s => s._id)];

        // نجيب عينة من المنتجات (آخر 4 مثلاً)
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