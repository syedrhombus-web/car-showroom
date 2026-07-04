import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Container, Row, Col, Button, Form, Badge, Alert } from 'react-bootstrap';

const CarDetails = () => {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  
  // Inquiry State
  const [inquiry, setInquiry] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  
  // User State
  const userId = localStorage.getItem('userId');
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    // Fetch Car
    axios.get(`http://localhost:5000/api/cars/${id}`)
      .then(res => setCar(res.data))
      .catch(err => console.error(err));

    // Check Wishlist (if logged in)
    if (userId) {
      axios.get(`http://localhost:5000/api/user/${userId}`)
        .then(res => {
          const exists = res.data.wishlist.some(item => item._id === id || item === id);
          setInWishlist(exists);
        });
    }
  }, [id, userId]);

  const handleWishlist = async () => {
    if (!userId) return alert("Please login to save cars!");
    await axios.put(`http://localhost:5000/api/user/wishlist/${userId}`, { carId: id });
    setInWishlist(!inWishlist);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/inquiries', {
      carId: id,
      carName: `${car.make} ${car.model}`,
      ...inquiry
    });
    setSent(true);
    setInquiry({ name: '', email: '', message: '' });
  };

  if (!car) return <div className="text-white text-center mt-5">Loading...</div>;

  return (
    <Container className="pt-5 mt-4">
      <Row className="glass-card p-4">
        <Col md={7}>
          <img 
            src={car.image && car.image.startsWith('http') ? car.image : (car.image ? `http://localhost:5000/uploads/${car.image}` : 'https://via.placeholder.com/600')} 
            alt={car.model} 
            className="img-fluid rounded shadow-lg mb-3"
          />
        </Col>
        <Col md={5} className="text-white">
          <div className="d-flex justify-content-between align-items-start">
             <div>
               <h1 className="fw-bold mb-0">{car.make} {car.model}</h1>
               <Badge bg="info" className="mb-3 text-dark">{car.year}</Badge>
             </div>
             <Button variant="outline-danger" onClick={handleWishlist}>
               {inWishlist ? '❤️ Saved' : '♡ Save'}
             </Button>
          </div>

          <h2 className="text-info mb-4">${car.price.toLocaleString()}</h2>
          <p className="lead" style={{fontSize: '1rem'}}>{car.description}</p>
          
          <hr className="border-secondary my-4" />
          
          {/* Inquiry Form */}
          <h4 className="mb-3">📩 Contact Seller</h4>
          {sent ? (
            <Alert variant="success">Inquiry sent! We will contact you soon.</Alert>
          ) : (
            <Form onSubmit={handleInquirySubmit}>
              <Form.Group className="mb-2">
                <Form.Control placeholder="Your Name" required value={inquiry.name} onChange={e => setInquiry({...inquiry, name: e.target.value})} />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Control type="email" placeholder="Your Email" required value={inquiry.email} onChange={e => setInquiry({...inquiry, email: e.target.value})} />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Control as="textarea" rows={3} placeholder="I am interested in this car..." required value={inquiry.message} onChange={e => setInquiry({...inquiry, message: e.target.value})} />
              </Form.Group>
              <Button type="submit" className="btn-neon w-100">Send Message</Button>
            </Form>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default CarDetails;