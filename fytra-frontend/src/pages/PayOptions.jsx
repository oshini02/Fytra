import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Modal, Card, List, Typography, message } from 'antd';
import { LeftCircleTwoTone } from '@ant-design/icons';
import axios from 'axios';
import '../assets/styles/payOptions.css';

const { Title, Text } = Typography;

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const paymentType = query.get('type'); // 'online' or 'cod'

  const token = localStorage.getItem('token');

  const [cartItems, setCartItems] = useState([]);
  const [form] = Form.useForm(); // for Online
  const [codForm] = Form.useForm(); // for COD
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/cart', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCartItems(res.data.data.items || []);
    } catch (err) {
      console.error('Cart fetch error:', err);
    }
  };

  const calculateTotal = () =>
    cartItems.reduce(
      (acc, item) =>
        item?.product?.price ? acc + item.product.price * item.quantity : acc,
      0
    );

  const handleSuccess = (msg) => {
    setCartItems([]);
    form.resetFields();
    codForm.resetFields();
    setCardNumber('');
    setExpiry('');

    message.success(msg, 2); 

    // Navigate after short delay so user sees success message
    setTimeout(() => {
      navigate('/product');
    }, 2000);
  };

  const handleOnlineSubmit = (values) => {
    handleSuccess(`Payment successful! Paid Rs.${calculateTotal().toFixed(2)}`);
  };

  const handleCodSubmit = (values) => {
    handleSuccess(`Order placed successfully for COD! Total Rs.${calculateTotal().toFixed(2)}`);
  };

  // Card formatting + sync with form
  const handleCardChange = (e) => {
    let digits = e.target.value.replace(/\D/g, '').slice(0, 16); // only digits, max 16
    let formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 '); // add spaces
    setCardNumber(formatted);

    // keep AntD form state synced
    form.setFieldsValue({ cardNumber: formatted });
  };

  // Expiry formatting (MM/YY) + sync with form
  const handleExpiryChange = (e) => {
    const raw = e.target.value;
    const digits = raw.replace(/\D/g, '').slice(0, 4);

    let formatted = '';
    if (digits.length === 0) {
      formatted = '';
    } else if (digits.length <= 2) {
      formatted = digits;
    } else {
      formatted = digits.slice(0, 2) + '/' + digits.slice(2);
    }

    setExpiry(formatted);
    form.setFieldsValue({ expiry: formatted });
  };

  return (
    <div className="checkout-container">
      <div className="checkout-header">
        <Button
          type="text"
          icon={<LeftCircleTwoTone style={{ fontSize: 28 }} />}
          onClick={() => navigate('/payment-dashboard')}
        />
        <Title level={2}>
          {paymentType === 'online' ? 'Online Payment' : 'Cash On Delivery'}
        </Title>
      </div>

      <div className="checkout-content">
        {paymentType === 'online' && (
          <Card title="Card Details" className="checkout-card">
            <Form form={form} layout="vertical" onFinish={handleOnlineSubmit}>
              {/* Cardholder Name */}
              <Form.Item
              name="name"
              label="Name on Card"
              rules={[
                  { required: true, message: 'Please enter cardholder name' },
                  { pattern: /^[A-Za-z\s]+$/, message: 'Name can only contain letters and spaces' },
                  { max: 50, message: 'Name cannot exceed 50 characters' },
              ]}
>
  <Input
    placeholder="Name on Card"
    autoComplete="cc-name"
    onBeforeInput={(e) => {
      const char = e.data;
      if (char && !/^[A-Za-z\s]$/.test(char)) {
        e.preventDefault(); //  block invalid input
      }
    }}
  />
</Form.Item>



              {/* Card Number */}
              <Form.Item
                name="cardNumber"
                label="Card Number"
                rules={[
                  { required: true, message: 'Please enter card number' },
                  {
                    pattern: /^(\d{4}\s){3}\d{4}$/,
                    message: 'Card number must be 16 digits (xxxx xxxx xxxx xxxx)',
                  },
                ]}
              >
                <Input
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  value={cardNumber}
                  onChange={handleCardChange}
                  inputMode="numeric"
                  autoComplete="cc-number"
                />
              </Form.Item>

                

              {/* Expiry */}
              <Form.Item
                name="expiry"
                label="Expiry (MM/YY)"
                rules={[
                  { required: true, message: 'Please enter expiry date' },
                  {
                    pattern: /^(0[1-9]|1[0-2])\/\d{2}$/,
                    message: 'Expiry must be in MM/YY format',
                  },
                ]}
              >
                <Input
                  placeholder="MM/YY"
                  maxLength={5}
                  value={expiry}
                  onChange={handleExpiryChange}
                  inputMode="numeric"
                  autoComplete="cc-exp"
                />
              </Form.Item>

              {/* CVV */}
              <Form.Item
                name="cvv"
                label="CVV"
                rules={[
                  { required: true, message: 'Please enter CVV' },
                  { pattern: /^\d{3}$/, message: 'CVV must be 3 digits' },
                ]}
              >
                <Input placeholder="123" maxLength={3} inputMode="numeric" />
              </Form.Item>

              <Title level={4}>Order Summary</Title>
              {cartItems.length > 0 ? (
                <List
                  dataSource={cartItems}
                  renderItem={(item) => (
                    <List.Item>
                      <Text>{item.product.name} x {item.quantity}</Text>
                      <Text strong>Rs.{(item.product.price * item.quantity).toFixed(2)}</Text>
                    </List.Item>
                  )}
                />
              ) : (
                <Text>Your cart is empty.</Text>
              )}
              <p><strong>Total: Rs.{calculateTotal().toFixed(2)}</strong></p>

              <Button type="primary" htmlType="submit" block>
                Pay Now
              </Button>
            </Form>
          </Card>
        )}

        {paymentType === 'cod' && (
          <Card title="Shipping Details" className="checkout-card">
            <Form form={codForm} layout="vertical" onFinish={handleCodSubmit}>
              <Form.Item name="firstName" label="First Name" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="lastName" label="Last Name" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="address" label="Address" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="city" label="City" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="postalCode" label="Postal Code" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="country" label="Country" rules={[{ required: true }]}><Input /></Form.Item>

              <Title level={4}>Order Summary</Title>
              {cartItems.length > 0 ? (
                <List
                  dataSource={cartItems}
                  renderItem={(item) => (
                    <List.Item>
                      <Text>{item.product.name} x {item.quantity}</Text>
                      <Text strong>Rs.{(item.product.price * item.quantity).toFixed(2)}</Text>
                    </List.Item>
                  )}
                />
              ) : (
                <Text>Your cart is empty.</Text>
              )}
              <p><strong>Total: Rs.{calculateTotal().toFixed(2)}</strong></p>

              <Button type="primary" htmlType="submit" block>Confirm Order</Button>
            </Form>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Checkout;
