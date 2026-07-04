import { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, Button, Row, Col, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Home = () => {
  const [cars, setCars] = useState([]);
  const [search, setSearch] = useState('');
  
  // Pagination Config
  const [currentPage, setCurrentPage] = useState(1);
  const carsPerPage = 21;

  // Fetch & Shuffle on Load
  useEffect(() => {
    axios.get('http://localhost:5000/api/cars')
      .then(res => {
        const shuffledCars = [...res.data];
        for (let i = shuffledCars.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffledCars[i], shuffledCars[j]] = [shuffledCars[j], shuffledCars[i]];
        }
        setCars(shuffledCars);
      })
      .catch(err => console.error(err));
  }, []);

  // Reset page when searching
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  // --- Filtering & Slicing ---
  const filteredCars = cars.filter(car => {
    // 1. Create a "Master String" of the car's data
    const carData = `${car.make} ${car.model} ${car.year} ${car.price}`.toLowerCase();
    
    // 2. Split user input into valid words (removes extra spaces)
    const searchWords = search.toLowerCase().split(' ').filter(word => word.trim() !== '');

    // 3. Keep car only if it contains EVERY word typed
    return searchWords.every(word => carData.includes(word));
  });

  const indexOfLastCar = currentPage * carsPerPage;
  const indexOfFirstCar = indexOfLastCar - carsPerPage;
  const currentCars = filteredCars.slice(indexOfFirstCar, indexOfLastCar);
  const totalPages = Math.ceil(filteredCars.length / carsPerPage);

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- 🧠 Smart Pagination Logic ---
  const getPaginationGroup = () => {
    let start = Math.floor((currentPage - 1) / 5) * 5;
    const range = [];
    
    // If fewer than 7 pages, just show all of them
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) range.push(i);
      return range;
    }

    // Logic for "Start", "Middle", and "End" views
    if (currentPage <= 4) {
      // Near start: Show 1, 2, 3, 4, 5 ... Last
      return [1, 2, 3, 4, 5, '...', totalPages];
    } else if (currentPage >= totalPages - 3) {
      // Near end: Show 1 ... 17, 18, 19, 20
      return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    } else {
      // In middle: Show 1 ... 9, 10, 11 ... 20
      return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
    }
  };

  return (
    <div className="pt-4 pb-5">
      <h1 className="text-center mb-5" style={{fontWeight: 800, letterSpacing: '2px'}}>
        PREMIUM INVENTORY
      </h1>
      
      <Form.Control 
        type="text" 
        placeholder="🔍 Search by Make (e.g., BMW, Audi)..." 
        className="mb-5 mx-auto w-50"
        style={{ 
          background: 'rgba(255,255,255,0.1)', 
          color: 'white', 
          border: 'none', 
          padding: '15px',
          borderRadius: '30px',
          textAlign: 'center'
        }}
        onChange={(e) => setSearch(e.target.value)}
      />

      <Row>
        {currentCars.map(car => (
          <Col md={4} key={car._id} className="mb-4">
            <Card className="glass-card h-100 text-white border-0">
              <Card.Img 
                variant="top" 
                src={car.image && car.image.startsWith('http') 
                      ? car.image 
                      : (car.image ? `http://localhost:5000/uploads/${car.image}` : 'https://via.placeholder.com/300')} 
                className="car-img"
              />
              <Card.Body className="d-flex flex-column">
                <Card.Title className="fs-4">{car.make} {car.model}</Card.Title>
                <Card.Text className="text-muted mb-4">
                  {car.year} • ${car.price.toLocaleString()}
                </Card.Text>
                <Button as={Link} to={`/car/${car._id}`} className="btn-neon mt-auto">
                  View Specs
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Smart Pagination Bar */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-4 align-items-center gap-2">
          
          {/* Prev Button */}
          <Button 
            variant="outline-info" 
            disabled={currentPage === 1} 
            onClick={() => paginate(currentPage - 1)}
            style={{ borderRadius: '50%', width: '40px', height: '40px', padding: 0 }}
          >
            &lt;
          </Button>

          {/* Dynamic Page Numbers */}
          {getPaginationGroup().map((item, index) => (
            <Button
              key={index}
              onClick={() => typeof item === 'number' ? paginate(item) : null}
              disabled={item === '...'}
              className={currentPage === item ? 'btn-neon active' : ''}
              style={{
                background: currentPage === item ? '#00d2ff' : 'transparent',
                color: currentPage === item ? 'black' : (item === '...' ? 'gray' : 'white'),
                border: item === '...' ? 'none' : (currentPage === item ? '1px solid #00d2ff' : '1px solid rgba(255,255,255,0.3)'),
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                fontWeight: item === '...' ? 'bold' : 'normal',
                pointerEvents: item === '...' ? 'none' : 'auto'
              }}
            >
              {item}
            </Button>
          ))}

          {/* Next Button */}
          <Button 
            variant="outline-info" 
            disabled={currentPage === totalPages} 
            onClick={() => paginate(currentPage + 1)}
            style={{ borderRadius: '50%', width: '40px', height: '40px', padding: 0 }}
          >
            &gt;
          </Button>
        </div>
      )}
    </div>
  );
};

export default Home;