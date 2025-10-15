import React from 'react';
import { Card } from 'antd';
import { LeftCircleTwoTone } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import '../assets/styles/paymentDashboard.css';

const { Meta } = Card;
const IMG_STYLE = { width: '100%', height: 160, objectFit: 'cover' };

const PaymentDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="payment-dashboard-container"> 
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          marginBottom: '20px',
          marginTop: '50px'
        }}
      >
        <button
          type="button"
          onClick={() => navigate('/cart')}
          style={{
            position: 'absolute',
            left: '10px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          <LeftCircleTwoTone style={{ fontSize: 28 }} />
        </button>
        <h1 style={{ color: 'brown', margin: 0 }}>Payment Method</h1>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 20,
          flexWrap: 'wrap',
          minHeight: '75vh',
        }}
      >
        <Card
          hoverable
          className="payment-card"
          // style={{ width: 240, height: 300 }}
          cover={
            <img
              alt="Card payment"
              src="https://api.cryptocloud.plus/media/articles/img_1717499977.223382.jpg"
              style={IMG_STYLE}
            />
          }
          onClick={() => navigate('/checkout?type=online')}
        >
          <Meta title="Card Payment" description="Now you can pay with cards (Master / Visa)" />
        </Card>

        <Card
          hoverable
          className="payment-card"
          // style={{ width: 240, height: 300 }}
          cover={
            <img
              alt="Cash on delivery"
              src="https://outviocmsassets.s3.eu-central-1.amazonaws.com/ckzpe1c6d0002796g2awifpw8.jpg"
              style={IMG_STYLE}
            />
          }
          onClick={() => navigate('/checkout?type=cod')}
        >
          <Meta title="Cash On Delivery" description="Cash on delivery is now available" />
        </Card>
      </div>
    </div> 
  );
};

export default PaymentDashboard;
