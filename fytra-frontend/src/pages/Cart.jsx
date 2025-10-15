import React from 'react';
import { useCart } from '../context/CartContext';
import '../assets/styles/cart.css';
import { useNavigate } from "react-router-dom";
import { FaTrash } from "react-icons/fa"; 

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, clearCart, updateQuantity, loading } = useCart();

  const handlePay = () => {
    navigate("/payment-dashboard");
  };

  const calculateTotal = () => {
    return cartItems.reduce((acc, item) => {
      if (item && item.product && typeof item.product.price === 'number') {
        return acc + (item.product.price * item.quantity);
      }
      return acc;
    }, 0);
  };

  const handleImageError = (e) => {
    e.target.src = '/images/bmm.jpg';
    e.target.alt = 'Image not available';
  };

  // if (loading) return <p>Loading cart...</p>;

if (loading) {
  return (
    <div className="cart-loading">
      <div className="spinner"></div>
      <p>Loading your cart...</p>
    </div>
  );
}



  const validCartItems = cartItems.filter(item => item && item.product);

  return (
    <div className="cart-container">
      <h2>Your Cart</h2>

      {validCartItems.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <table className="cart-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Subtotal</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {validCartItems.map(({ product, quantity }) => (
                <tr key={product._id}>
                  <td>
                    <img
                      src={product.image}
                      alt={product.name || 'Product Image'}
                      className="cart-img"
                      onError={handleImageError}
                    />
                  </td>
                  <td>{product.name || 'Unknown Product'}</td>
                  <td>Rs. {product.price}</td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      value={quantity || 1}
                      onChange={(e) =>
                        updateQuantity(product._id, parseInt(e.target.value))
                      }
                      className="qty-input"
                    />
                  </td>
                  <td>Rs. {(product.price * quantity).toFixed(2)}</td>
                  <td>
                    <button
                      className="remove-btn icon-only"
                      onClick={() => removeFromCart(product._id)}
                      title="Remove item"
                    >
                      <FaTrash className="delete-icon" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="cart-summary">
            <p>
              Total: <strong>Rs. {calculateTotal().toFixed(2)}</strong>
            </p>
            <button className="clear-btn" onClick={clearCart}>
              Clear Cart
            </button>
            <button className="checkout-btn" onClick={handlePay}>
              Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;


