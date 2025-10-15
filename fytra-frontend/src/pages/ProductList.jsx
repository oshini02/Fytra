import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import '../assets/styles/productList.css';
import { useCart } from '../context/CartContext';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart } = useCart();

  // get categories & title from ProductManagePage
  const selectedCategories = location.state?.categories || ["all"];
  const pageTitle = location.state?.title || "All Products";

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/products');
        let allProducts = res.data.data.products;

        //  filter by multiple categories
        if (!(selectedCategories.length === 1 && selectedCategories[0] === "all")) {
          allProducts = allProducts.filter((p) =>
            selectedCategories.includes(p.category)
          );
        }

        setProducts(allProducts);
      } catch (error) {
        setMessage('Error fetching products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategories]);


  if (loading) {
  return (
    <div className="cart-loading">
      <div className="spinner"></div>
      <p>Loading your cart...</p>
    </div>
  );
}


  const handleImageError = (e) => {
    e.target.src = '/images/bmm.jpg';
    e.target.alt = 'Image not available';
  };

  return (
    <div className="product-list-container">
      <h2>{pageTitle}</h2>
      {message && <p className="message">{message}</p>}
      <div className="product-grid">
        {products.length === 0 ? (
          <p>No products available</p>
        ) : (
          products.map((product) => (
            <div key={product._id} className="product-card">
              <img
                src={product.image}
                alt={product.name}
                className="product-image"
                onError={handleImageError}
              />
              <h3>{product.name}</h3>
              <p className="category">{product.category}</p>

              <p className="description">{product.description}</p>

            <p className="price">Rs. {product.price.toFixed(2)}</p>
              <button
                className="add-to-cart-btn"
                onClick={() => {
                  addToCart(product._id, 1);
                  navigate('/cart');
                }}
              >
                Add to Cart
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProductList;

