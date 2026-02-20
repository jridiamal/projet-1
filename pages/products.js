"use client";

import Header from "@/components/Header";
import styled from "styled-components";
import Center from "@/components/Center";
import { mongooseConnect } from "@/lib/mongoose";
import { Product } from "@/models/Product";
import ProductsGrid from "@/components/ProductsGrid";
import Title from "@/components/Title";
import { useState } from "react";

const PageContent = styled.div`
  background-color: #f5f5f7;
  margin-top: 60px;
  padding: 20px 0 100px 0;
`;

const SearchWrapper = styled.div`
  margin: 20px 0;
  display: flex;
  justify-content: flex-end;
`;

const SearchInput = styled.input`
   width: 100%;
  max-width: 500px;
  padding: 12px 20px;
  border-radius: 25px;
  border: 1px solid #ccc;
  font-size: 1rem;
  outline: none;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
  &:focus {
    border-color: #007bff;
    box-shadow: 0 2px 10px rgba(0, 123, 255, 0.2);
  }
`;

const NoResults = styled.div`
  text-align: center;
  padding: 50px;
  color: #888;
  font-size: 1.2rem;
`;

export default function ProductsPage({ products }) {
  const [phrase, setPhrase] = useState("");

  const filteredProducts = products.filter((p) =>
    p.title.toLowerCase().includes(phrase.toLowerCase())
  );

  return (
    <>
      <Header />
      <PageContent>
        <Center>
          <Title>tous les produits</Title>
          <SearchWrapper>
            <SearchInput
              value={phrase}
              onChange={(ev) => setPhrase(ev.target.value)}
              placeholder="Rechercher un produit..."
            />
          </SearchWrapper>
          {filteredProducts.length > 0 ? (
            <ProductsGrid products={filteredProducts} />
          ) : (
            <NoResults>Aucun résultat trouvé pour "{phrase}"</NoResults>
          )}
        </Center>
      </PageContent>
    </>
  );
}

export async function getServerSideProps() {
  await mongooseConnect();
  const products = await Product.find({}, null, { sort: { _id: -1 } });
  return {
    props: {
      products: JSON.parse(JSON.stringify(products)),
    },
  };
}