import { useState } from 'react';
import axios from 'axios';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';

const UserSignup = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/user/signup', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center pt-5" style={{ minHeight: '80vh' }}>
      <Card className="glass-card p-4 text-white" style={{ width: '400px' }}>
        <h2 className="text-center mb-4">Create Account</h2>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Username</Form.Label>
            <Form.Control type="text" onChange={e => setFormData({...formData, username: e.target.value})} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" onChange={e => setFormData({...formData, email: e.target.value})} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" onChange={e => setFormData({...formData, password: e.target.value})} required />
          </Form.Group>
          <Button type="submit" className="btn-neon w-100 mb-3">Sign Up</Button>
          <div className="text-center">
            <small>Already have an account? <Link to="/login" className="text-info">Login</Link></small>
          </div>
        </Form>
      </Card>
    </Container>
  );
};

export default UserSignup;