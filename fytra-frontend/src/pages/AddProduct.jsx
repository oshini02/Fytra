// export default AddProduct;
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import '../assets/styles/addProduct.css';

const AddProduct = () => {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'supplements',
    stock: '',
    image: null,
  });
  const [previewImage, setPreviewImage] = useState(null);
  const [toast, setToast] = useState({ message: '', type: '', visible: false });

  const fileInputRef = useRef(null);
  const token = localStorage.getItem('token');

  const categories = ['supplements', 'equipment', 'clothing', 'accessories', 'nutrition'];

  // Toast function
  const showToast = (message, type = 'success') => {
    setToast({ message, type, visible: true });
    setTimeout(() => {
      setToast({ ...toast, visible: false });
    }, 2000); // 2 seconds
  };

  // Fetch products
  const fetchProducts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/products/admin/all', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(res.data.data.products || []);
    } catch (error) {
      showToast('Error fetching products', 'error');
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      const file = files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          setFormData({ ...formData, image: ev.target.result });
          setPreviewImage(ev.target.result);
        };
        reader.readAsDataURL(file);
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, image: previewImage };
      if (editingProduct) {
        await axios.put(`http://localhost:5000/api/products/${editingProduct}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        showToast('Product updated successfully', 'success');
      } else {
        await axios.post('http://localhost:5000/api/products', payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        showToast('Product added successfully', 'success');
      }
      fetchProducts();
      handleCancelEdit();
    } catch (error) {
      showToast(error.response?.data?.message || 'Error saving product', 'error');
    }
  };

  // Start edit
  const handleEdit = (product) => {
    setEditingProduct(product._id);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: product.image,
    });
    setPreviewImage(product.image);
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'supplements',
      stock: '',
      image: null,
    });
    setPreviewImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Delete product
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showToast('Product deleted successfully', 'success');
      fetchProducts();
      handleCancelEdit();
    } catch (error) {
      showToast('Error deleting product', 'error');
    }
  };

  return (
    <div className="admin-products-container">
      <div>
        {/* <button className="adminp-button" onClick={() => navigate('/admin-dashboard')}>
          Back
        </button> */}
        <button className="back-button" onClick={() => navigate('/admin-dashboard')}>← Back</button>
        </div>
      {/* Toast */}
      {toast.visible && (
        <div className={`toast-popup ${toast.type}`}>
          {toast.message}
        </div>
      )}

      {/* FORM SECTION */}
      <div className="product-form-container">
        <h2>{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
        <form onSubmit={handleSubmit} className="product-form">
          <input
            type="text"
            name="name"
            placeholder="Product Name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            required
          />
          <input
            type="number"
            name="price"
            placeholder="Price"
            value={formData.price}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
          />
          <select name="category" value={formData.category} onChange={handleChange}>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
          <input
            type="number"
            name="stock"
            placeholder="Stock Quantity"
            value={formData.stock}
            onChange={handleChange}
            required
            min="0"
          />
          <input
            type="file"
            name="image"
            accept="image/*"
            onChange={handleChange}
            ref={fileInputRef}
          />
          {previewImage && (
            <div className="image-preview">
              <img src={previewImage} alt="Preview" />
            </div>
          )}
          <div className="form-buttons">
            <button type="submit">
              {editingProduct ? 'Update Product' : 'Add Product'}
            </button>
            {editingProduct && (
              <button type="button" onClick={handleCancelEdit} className="cancel-btn">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* TABLE SECTION */}
      <div className="product-table-container">
        <h2>All Products</h2>
        <table className="admin-product-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Category</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td>
                  <img src={p.image} alt={p.name} />
                </td>
                <td>{p.name}</td>
                <td>Rs. {p.price}</td>
                <td>{p.stock}</td>
                <td>{p.category}</td>
                <td className="action-buttons">
                  <FaEdit className="edit-icon" onClick={() => handleEdit(p)} />
                  <FaTrash className="delete-icon" onClick={() => handleDelete(p._id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AddProduct;
