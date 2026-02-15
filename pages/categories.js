"use client";

import Header from "@/components/Header";
import Center from "@/components/Center";
import styled from "styled-components";
import Link from "next/link";
import { useState, useContext } from "react";
import { CartContext } from "@/components/CartContext";
import { motion, AnimatePresence } from "framer-motion";

// --- Styled Components (نفس اللي عندك مع تحسينات بسيطة) ---
const PageWrapper = styled.div`
  background-color: #f5f5f7;
  min-height: 100vh;
  margin-top: 60px;
  padding: 20px 0;
`;

const CategorySection = styled.section`
  padding: 40px 0;
  border-bottom: 1px solid #e1e1e1;
`;

const CategoryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 25px;
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  font-weight: 800;
  color: #1d1d1f;
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
`;

// --- تحسين الـ Property Tag ---
const PropertyTag = styled.span`
  font-size: 0.75rem;
  background: #eee;
  padding: 2px 8px;
  border-radius: 10px;
  margin-right: 5px;
  color: #666;
`;

// ... (بقية الـ Styled Components متاعك Card, ImageBox, etc.)
const Card = styled.div` background: #fff; border-radius: 12px; overflow: hidden; position: relative; transition: all 0.3s ease; box-shadow: 0 4px 15px rgba(0,0,0,0.05); &:hover { box-shadow: 0 15px 30px rgba(0,0,0,0.1); transform: translateY(-5px); } `;
const ImageBox = styled.div` position: relative; height: 220px; background: #fbfbfd; overflow: hidden; `;
const AnimatedProductImg = styled(motion.img)` position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; padding: 15px; `;
const Info = styled.div` padding: 15px; text-align: center; `;
const ProductName = styled.h3` font-size: 1rem; font-weight: 600; margin: 5px 0; color: #1d1d1f; `;
const PriceText = styled.div` font-size: 1.1rem; font-weight: 700; color: #000; span { font-size: 0.7rem; color: #d63031; } `;

function ProductItem({ product }) {
  const { addProduct } = useContext(CartContext);
  const [currentImage, setCurrentImage] = useState(product.images?.[0]);

  // استخراج الخصائص لعرضها (مثلا عدد الصفحات)
  const productProperties = product.properties || {};

  return (
    <Card>
      <Link href={`/product/${product._id}`} style={{ textDecoration: 'none' }}>
        <ImageBox>
          <AnimatedProductImg
            key={currentImage}
            src={currentImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            alt={product.title}
          />
        </ImageBox>
        <Info>
          {/* عرض الخصائص كـ Tags صغار */}
          <div style={{ marginBottom: '8px' }}>
            {Object.entries(productProperties).map(([key, value]) => (
              <PropertyTag key={key}>{value}</PropertyTag>
            ))}
          </div>
          <ProductName>{product.title}</ProductName>
          <PriceText>{product.price} TND <span>(HT)</span></PriceText>
        </Info>
      </Link>
    </Card>
  );
}

export default function CategoriesPage({ categoriesWithProducts = [] }) {
  return (
    <PageWrapper>
      <Header />
      <Center>
        {categoriesWithProducts.map((cat) => (
          <CategorySection key={cat._id}>
            <CategoryHeader>
              <SectionTitle>{cat.name}</SectionTitle>
              <Link href={`/category/${cat._id}`} style={{color:'#007bff', textDecoration:'none'}}>Voir tout</Link>
            </CategoryHeader>
            <ProductsGrid>
              {cat.products.map(product => (
                <ProductItem key={product._id} product={product} />
              ))}
            </ProductsGrid>
          </CategorySection>
        ))}
      </Center>
    </PageWrapper>
  );
}

// --- الجزء المهم: الـ Server Side مع الـ Parent Logic ---
export async function getServerSideProps() {
  const { mongooseConnect } = require("@/lib/mongoose");
  const { Category } = require("@/models/Category");
  const { Product } = require("@/models/Product");

  await mongooseConnect();

  // 1. نجيبو فقط الـ Main Categories (اللي معندهمش Parent)
  const mainCategories = await Category.find({ parent: { $exists: false } });
  
  const categoriesWithProducts = [];

  for (const mainCat of mainCategories) {
    // 2. لكل صنف رئيسي، نلوجو على الأصناف الفرعية متاعو
    const subCategories = await Category.find({ parent: mainCat._id });
    const catIds = [mainCat._id, ...subCategories.map(c => c._id)];

    // 3. نجيبو الـ Products اللي تابعين الصنف الرئيسي أو أي صنف فرعي تحتو
    const products = await Product.find({ category: { $in: catIds } }, null, {
      limit: 4,
      sort: { '_id': -1 }
    });

    if (products.length > 0) {
      categoriesWithProducts.push({
        _id: mainCat._id.toString(),
        name: mainCat.name,
        products: JSON.parse(JSON.stringify(products)),
      });
    }
  }

  return {
    props: {
      categoriesWithProducts: JSON.parse(JSON.stringify(categoriesWithProducts)),
    }
  };
}