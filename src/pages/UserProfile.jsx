import { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    if (!userId) navigate('/login');
    else fetchUser();
  }, [navigate]);

  const fetchUser = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/user/${userId}`);
      setUser(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    navigate('/');
    window.location.reload();
  };

  if (!user) return <div className="text-white text-center mt-5">Loading Profile...</div>;

  return (
    <Container className="pt-5 text-white">
      <div className="d-flex justify-content-between align-items-center mb-5">
        <h1>Welcome, {user.username} 👋</h1>
        <Button variant="outline-danger" onClick={handleLogout}>Logout</Button>
      </div>

      <h3 className="mb-4 text-info">❤️ Your Wishlist</h3>
      {user.wishlist.length === 0 ? (
        <p>No cars saved yet. Go <Link to="/" className="text-info">explore the showroom!</Link></p>
      ) : (
        <Row>
          {user.wishlist.map(car => (
            <Col md={4} key={car._id} className="mb-4">
              <Card className="glass-card h-100 text-white border-0">
                <Card.Img 
                  variant="top" 
                  src={car.image && car.image.startsWith('http') 
                        ? car.image 
                        : (car.image ? `http://localhost:5000/uploads/${car.image}` : 'https://via.placeholder.com/300')} 
                  className="car-img"
                />
                <Card.Body>
                  <Card.Title>{car.make} {car.model}</Card.Title>
                  <Button as={Link} to={`/car/${car._id}`} className="btn-neon w-100 mt-2">View Details</Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default UserProfile;