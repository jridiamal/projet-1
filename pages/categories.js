"use client";

import Header from "@/components/Header";
import Center from "@/components/Center";
import styled from "styled-components";
import Link from "next/link";
import ProductBox from "@/components/ProductBox"; 

// --- Styled Components ---
const PageWrapper = styled.div`
  background-color: #f5f5f7;
  min-height: 100vh;
  margin-top: 60px;
  padding: 20px 0;
`;

const CategorySection = styled.section`
  padding-top: 50px;
  margin-bottom: 30px;
`;

const CategoryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 25px;
`;

const PrimaryBlue = "#007bff";

const BackArrow = styled(Link)`
  text-decoration: none;
  font-size: 1.8rem;
  color: ${PrimaryBlue};
  font-weight: 700;
  transition: transform 0.2s;
  display: flex;
  align-items: center;
  &:hover { transform: translateX(-5px); }
`;

const SectionTitle = styled.h2`
  font-size: 2.2rem;
  font-weight: 800;
  margin: 0;
  color: #1d1d1f;
  flex-grow: 1;
  margin-left: 15px;
`;

const ShowAllLink = styled(Link)`
  color: ${PrimaryBlue};
  text-decoration: none;
  font-weight: 600;
  &:hover { text-decoration: underline; }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 25px;
`;

const ShowMoreCard = styled(Link)`
  background: #e8e8ed;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: #424245;
  font-weight: 700;
  gap: 10px;
  min-height: 350px;
  transition: all 0.3s ease;
  &:hover { 
    background: #d2d2d7; 
    color: #000; 
    transform: translateY(-5px);
  }
`;

// --- Main Component ---
export default function CategoriesPage({ categoriesWithProducts = [] }) {
  return (
    <PageWrapper>
      <Header />
      <Center>
        {categoriesWithProducts.map((cat, index) => (
          <CategorySection key={cat._id}>
            <CategoryHeader>
              {index === 0 && <BackArrow href={"/"}>←</BackArrow>}
              <SectionTitle>{cat.name}</SectionTitle>
              <ShowAllLink href={`/category/${cat._id}`}>Voir tout</ShowAllLink>
            </CategoryHeader>

            <ProductsGrid>
              {/* عرض المنتجات باستخدام الـ ProductBox الموحد */}
              {cat.products.map(product => (
                <ProductBox key={product._id} {...product} />
              ))}

              {/* كارت "اكتشف المزيد" في آخر كل قسم */}
              <ShowMoreCard href={`/category/${cat._id}`}>
                <span>Découvrir plus</span>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </ShowMoreCard>
            </ProductsGrid>
          </CategorySection>
        ))}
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
    
    // جلب جميع الأصناف
    const categories = await Category.find();
    const categoriesWithProducts = [];

    for (const cat of categories) {
        // جلب الأصناف الفرعية (Sub-categories)
        const subCats = await Category.find({parent: cat._id});
        const catIds = [cat._id, ...subCats.map(c => c._id)];

        // جلب آخر 3 منتجات تابعة لهذا الصنف أو فروعه
        const products = await Product.find({ category: {$in: catIds} }, null, { 
            limit: 3, 
            sort: { '_id': -1 } 
        });

        // لا نظهر القسم إلا إذا كان يحتوي على منتجات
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