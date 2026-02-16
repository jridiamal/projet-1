"use client";

import Header from "@/components/Header";
import Center from "@/components/Center";
import styled from "styled-components";
import Link from "next/link";
import ProductBox from "@/components/ProductBox";

// --- Styled Components ---

const PageWrapper = styled.div`
  background-color: #fbfbfd; /* Apple-like off-white */
  min-height: 100vh;
  padding-bottom: 50px;
`;

const CategorySection = styled.section`
  padding: 40px 0;
  border-bottom: 1px solid #e5e5e7;
  &:last-child { border-bottom: none; }
`;

const CategoryHeader = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 20px;
  padding: 0 10px;
`;

const SectionTitle = styled.h2`
  font-size: 1.8rem;
  font-weight: 700;
  color: #1d1d1f;
  margin: 0;
  letter-spacing: -0.5px;
  
  @media screen and (max-width: 768px) {
    font-size: 1.4rem;
  }
`;

const ShowAllLink = styled(Link)`
  color: #0066cc;
  text-decoration: none;
  font-size: 1rem;
  font-weight: 500;
  transition: opacity 0.2s;
  &:hover { opacity: 0.7; }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;

  /* Responsive Magic: تحويل الشبكة لـ Scroll أفقي في الموبايل */
  @media screen and (max-width: 768px) {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    padding: 10px;
    gap: 15px;
    &::-webkit-scrollbar { display: none; } /* hide scrollbar */
  }
`;

const ProductWrapper = styled.div`
  @media screen and (max-width: 768px) {
    min-width: 260px;
    scroll-snap-align: start;
  }
`;

const ShowMoreCard = styled(Link)`
  background: linear-gradient(145deg, #ffffff, #f0f0f3);
  border: 1px solid #d2d2d7;
  border-radius: 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: #1d1d1f;
  padding: 20px;
  min-height: 320px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 6px rgba(0,0,0,0.02);

  span {
    font-size: 1.1rem;
    font-weight: 600;
    margin-bottom: 10px;
  }

  .icon-circle {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: #0071e3;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    transition: transform 0.3s ease;
  }

  &:hover {
    transform: scale(1.02);
    box-shadow: 0 10px 20px rgba(0,0,0,0.08);
    .icon-circle { transform: rotate(-45deg); }
  }

  @media screen and (max-width: 768px) {
    min-width: 200px;
    min-height: 280px;
  }
`;

// --- Main Component ---
export default function CategoriesPage({ categoriesWithProducts = [] }) {
  return (
    <PageWrapper>
      <Header />
      <Center>
        <div style={{marginTop: '80px'}}>
           {categoriesWithProducts.map((cat) => (
            <CategorySection key={cat._id}>
              <CategoryHeader>
                <SectionTitle>{cat.name}</SectionTitle>
                <ShowAllLink href={`/category/${cat._id}`}>
                  Voir tout &rarr;
                </ShowAllLink>
              </CategoryHeader>

              <ProductsGrid>
                {cat.products.map(product => (
                  <ProductWrapper key={product._id}>
                    <ProductBox {...product} />
                  </ProductWrapper>
                ))}

                <ShowMoreCard href={`/category/${cat._id}`}>
                  <span>Explore {cat.name}</span>
                  <div className="icon-circle">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  </div>
                </ShowMoreCard>
              </ProductsGrid>
            </CategorySection>
          ))}
        </div>
      </Center>
    </PageWrapper>
  );
}

// --- Server Side Data Fetching (Keep it as is) ---
export async function getServerSideProps() {
    const { mongooseConnect } = require("@/lib/mongoose");
    const { Category } = require("@/models/Category");
    const { Product } = require("@/models/Product");

    await mongooseConnect();
    
    const categories = await Category.find({parent: null}); // نأخذ فقط الأصناف الرئيسية
    const categoriesWithProducts = [];

    for (const cat of categories) {
        const subCats = await Category.find({parent: cat._id});
        const catIds = [cat._id, ...subCats.map(c => c._id)];

        const products = await Product.find({ category: {$in: catIds} }, null, { 
            limit: 4, // زدنا العدد لـ 4 ليكون التصميم أجمل في الـ Grid
            sort: { '_id': -1 } 
        });

        if (products.length > 0) {
            categoriesWithProducts.push({
                _id: cat._id.toString(),
                name: cat.name,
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