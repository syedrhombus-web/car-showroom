import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="mt-auto py-5" style={{ 
      background: 'rgba(0, 0, 0, 0.9)', 
      backdropFilter: 'blur(10px)', 
      borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      color: '#adb5bd',
      position: 'relative',
      zIndex: 10
    }}>
      <Container>
        <Row className="gy-4">
          
          {/* Brand Column */}
          <Col md={4}>
            <h4 style={{ color: '#00d2ff', fontWeight: 'bold' }}>TURBO MOTORS</h4>
            <p className="mb-3">
              Experience the future of driving. We bring you the finest collection of premium, 
              sports, and luxury vehicles from around the globe.
            </p>
            <p>&copy; {new Date().getFullYear()} Turbo Motors. All rights reserved.</p>
          </Col>

          {/* Quick Links */}
          <Col md={2}>
            <h5 className="text-white mb-3">Explore</h5>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/" className="text-decoration-none footer-link">Showroom</Link></li>
              <li className="mb-2"><Link to="/login" className="text-decoration-none footer-link">User Login</Link></li>
              <li className="mb-2"><Link to="/signup" className="text-decoration-none footer-link">Register</Link></li>
              <li className="mb-2"><Link to="/admin" className="text-decoration-none footer-link">Admin Portal</Link></li>
            </ul>
          </Col>

          {/* Contact Info */}
          <Col md={3}>
            <h5 className="text-white mb-3">Contact Us</h5>
            <ul className="list-unstyled">
              <li className="mb-2"><strong className="text-white">Address:</strong> 123 Speed Street, Motor City</li>
              <li className="mb-2"><strong className="text-white">Phone:</strong> +1 (555) 123-4567</li>
              <li className="mb-2"><strong className="text-white">Email:</strong> support@turbomotors.com</li>
              <li className="mb-2"><strong className="text-white">Hours:</strong> Mon - Sat: 9:00 AM - 9:00 PM</li>
            </ul>
          </Col>

          {/* Social / Newsletter */}
          <Col md={3}>
            <h5 className="text-white mb-3">Stay Connected</h5>
            <p>Follow us for the latest arrivals and exclusive deals.</p>
            <div className="d-flex gap-3">
              <span className="footer-social">Instagram</span>
              <span className="footer-social">Twitter</span>
              <span className="footer-social">Facebook</span>
              <span className="footer-social">YouTube</span>
            </div>
          </Col>
        </Row>
      </Container>
      
      {/* Inline Style for Hover Effects */}
      <style>
        {`
          .footer-link {
            color: #adb5bd;
            transition: all 0.3s ease;
          }
          .footer-link:hover {
            color: #00d2ff;
            padding-left: 5px;
          }
          .footer-social {
            cursor: pointer;
            color: #adb5bd;
            font-weight: 500;
            transition: color 0.3s ease;
          }
          .footer-social:hover {
            color: #00d2ff;
            text-decoration: underline;
          }
        `}
      </style>
    </footer>
  );
};

export default Footer;