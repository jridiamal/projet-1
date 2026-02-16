"use client";
import Header from "@/components/Header";
import Center from "@/components/Center";
import styled from "styled-components";
import Link from "next/link";
import ProductBox from "@/components/ProductBox";

const PageWrapper = styled.div`
  background-color: #f5f5f7;
  min-height: 100vh;
  margin-top: 60px;
  padding: 20px 0;
`;

const CategorySection = styled.section`
  padding: 40px 0;
  border-bottom: 1px solid #eee;
`;

const CategoryHeader = styled.div`
  margin-bottom: 25px;
`;

const SectionTitle = styled.h2`
  font-size: 2.2rem;
  font-weight: 800;
  color: #1d1d1f;
  margin-bottom: 15px;
`;

const SubCatsGrid = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 30px;
`;

const SubCatLink = styled(Link)`
  background: #fff;
  border: 1px solid #d2d2d7;
  padding: 10px 20px;
  border-radius: 25px;
  text-decoration: none;
  color: #1d1d1f;
  font-weight: 500;
  font-size: 0.95rem;
  transition: all 0.2s;
  &:hover {
    border-color: #007bff;
    color: #007bff;
    background: #f0f7ff;
  }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 25px;
`;

export default function CategoriesPage({ mainCategories = [] }) {
  return (
    <PageWrapper>
      <Header />
      <Center>
        {mainCategories.map((cat) => (
          <CategorySection key={cat._id}>
            <CategoryHeader>
              <SectionTitle>{cat.name}</SectionTitle>
              {/* عرض الفروع كأزرار تحت العنوان */}
              {cat.subCategories?.length > 0 && (
                <SubCatsGrid>
                  {cat.subCategories.map(sub => (
                    <SubCatLink key={sub._id} href={`/category/${sub._id}`}>
                      {sub.name}
                    </SubCatLink>
                  ))}
                </SubCatsGrid>
              )}
            </CategoryHeader>

            <ProductsGrid>
              {cat.products.map(product => (
                <ProductBox key={product._id} {...product} />
              ))}
            </ProductsGrid>
          </CategorySection>
        ))}
      </Center>
    </PageWrapper>
  );
}

export async function getServerSideProps() {
  const { mongooseConnect } = require("@/lib/mongoose");
  const { Category } = require("@/models/Category");
  const { Product } = require("@/models/Product");

  await mongooseConnect();

  const categories = await Category.find({ parent: null });
  const mainCategoriesData = [];

  for (const mainCat of categories) {
    const subCats = await Category.find({ parent: mainCat._id });
    const catIds = [mainCat._id, ...subCats.map(s => s._id)];

    const products = await Product.find({ category: { $in: catIds } }, null, {
      limit: 4,
      sort: { '_id': -1 }
    });

    if (products.length > 0) {
      mainCategoriesData.push({
        _id: mainCat._id.toString(),
        name: mainCat.name,
        subCategories: JSON.parse(JSON.stringify(subCats)),
        products: JSON.parse(JSON.stringify(products)),
      });
    }
  }

  return {
    props: {
      mainCategories: JSON.parse(JSON.stringify(mainCategoriesData)),
    }
  };
}