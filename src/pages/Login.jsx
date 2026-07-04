import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Card, Form, Button, Container, Alert } from 'react-bootstrap';

const Login = () => {
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role === 'admin') navigate('/dashboard');
    if (role === 'user') navigate('/profile');
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { 
        loginIdentifier, 
        password 
      });

      // Clear any old session data first
      localStorage.clear();

      // Store new session data
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      localStorage.setItem('username', res.data.username);

      // Handle specific data
      if (res.data.role === 'user') {
          localStorage.setItem('userId', res.data.id);
          localStorage.setItem('userToken', res.data.token); // Keep compatibility
          navigate('/profile');
      } else {
          navigate('/dashboard');
      }

      // Force refresh to update Navbar state immediately
      window.location.reload(); 

    } catch (err) {
      setError('Invalid Username/Email or Password');
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{height: '80vh'}}>
      <Card className="glass-card p-5 text-white" style={{width: '400px'}}>
        <h2 className="text-center mb-4">Welcome Back</h2>
        {error && <Alert variant="danger">{error}</Alert>}
        
        <Form onSubmit={handleLogin}>
          <Form.Group className="mb-3">
            <Form.Label>Username (Admin) or Email (User)</Form.Label>
            <Form.Control 
              type="text" 
              placeholder="Enter credentials..."
              onChange={(e) => setLoginIdentifier(e.target.value)} 
              required
            />
          </Form.Group>
          <Form.Group className="mb-4">
            <Form.Label>Password</Form.Label>
            <Form.Control 
              type="password" 
              placeholder="Enter password..."
              onChange={(e) => setPassword(e.target.value)} 
              required
            />
          </Form.Group>
          <Button type="submit" className="btn-neon w-100 mb-3">Login</Button>
        </Form>
        
        <div className="text-center">
            <small>Don't have an account? <Link to="/signup" className="text-info">Sign Up</Link></small>
        </div>
      </Card>
    </Container>
  );
};

export default Login;