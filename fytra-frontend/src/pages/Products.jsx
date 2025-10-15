import React from "react";
import { FireOutlined, TrophyOutlined, GiftOutlined } from '@ant-design/icons';
import { useNavigate } from "react-router-dom";
import "../assets/styles/products.css";

const ProductManagePage = () => {
  const navigate = useNavigate();

  const productCategories = [
    {
      id: "groceries",
      title: "Health Groceries",
      icon: <GiftOutlined />,
      image: "/images/gros.jpg",
      backendCategories: ["accessories", "nutrition"], // mapped
    },
    {
      id: "supplements",
      title: "Fitness Supplements",
      icon: <FireOutlined />,
      image: "/images/sup.jpg",
      backendCategories: ["supplements"], // mapped
    },
    {
      id: "workout",
      title: "Workout Equipment",
      icon: <TrophyOutlined />,
      image: "/images/wor.jpg",
      backendCategories: ["equipment", "clothing"], // mapped
    },
  ];

  return (
    <div className="product-page">
      {/* Banner */}
      <div className="banner">
        <div className="banner-text">
          <p>Discover 100% ORGANIC</p>
          <h2>Dried fruits</h2>
          <h1>UP TO 75% OFF</h1>
          <button className="shop-btn" onClick={() => navigate("/product-list")}>
            Shop Now ➜
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="categories">
        <h3>Featured Categories</h3>
        <div className="category-list">
          {productCategories.map((category) => (
            <div
              key={category.id}
              className="category-card"
              onClick={() =>
                navigate("/product-list", { state: { categories: category.backendCategories, title: category.title } })
              }
            >
              <img src={category.image} alt={category.title} />
              <p>{category.title}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductManagePage;

