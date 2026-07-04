import { useState } from 'react';
import axios from 'axios';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';

const UserLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/user/login', formData);
      localStorage.setItem('userToken', res.data.token);
      localStorage.setItem('userId', res.data.userId);
      localStorage.setItem('username', res.data.username);
      navigate('/profile');
      window.location.reload(); // Quick refresh to update Navbar
    } catch (err) {
      setError('Invalid email or password');
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center pt-5" style={{ minHeight: '80vh' }}>
      <Card className="glass-card p-4 text-white" style={{ width: '400px' }}>
        <h2 className="text-center mb-4">User Login</h2>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" onChange={e => setFormData({...formData, email: e.target.value})} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" onChange={e => setFormData({...formData, password: e.target.value})} required />
          </Form.Group>
          <Button type="submit" className="btn-neon w-100 mb-3">Login</Button>
          <div className="text-center">
            <small>New here? <Link to="/signup" className="text-info">Create Account</Link></small>
          </div>
        </Form>
      </Card>
    </Container>
  );
};

export default UserLogin;