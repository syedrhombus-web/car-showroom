import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';

const Navigation = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem('role'); // 'admin' or 'user' or null
  const username = localStorage.getItem('username');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
    window.location.reload();
  };

  return (
    <Navbar variant="dark" expand="lg" className="navbar-glass fixed-top">
      <Container>
        <Navbar.Brand as={Link} to="/" style={{color: '#00d2ff', fontWeight: 'bold'}}>
           TURBO MOTORS
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center gap-3">
            <Nav.Link as={Link} to="/">Showroom</Nav.Link>

            {/* LOGGED IN VIEW */}
            {role ? (
              <>
                {role === 'admin' ? (
                  <Button as={Link} to="/dashboard" variant="outline-info" size="sm">
                     🔧 Admin Dashboard
                  </Button>
                ) : (
                  <Nav.Link as={Link} to="/profile" className="text-white">
                     👤 Hello, {username}
                  </Nav.Link>
                )}
                <Button variant="outline-danger" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              /* GUEST VIEW */
              <Nav.Link as={Link} to="/login" className="btn-neon px-3 text-white" style={{borderRadius: '20px'}}>
                 Login
              </Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;