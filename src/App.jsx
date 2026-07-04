import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Footer from './components/Footer'; // <--- Import Footer
import Home from './pages/Home';
import CarDetails from './pages/CarDetails';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import UserSignup from './pages/UserSignup';
import UserProfile from './pages/UserProfile';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  return (
    <Router>
      <div className="d-flex flex-column min-vh-100"> {/* Flexbox wrapper for sticky footer */}
        
        <Navigation />
        
        <div className="container mt-5 flex-grow-1"> {/* flex-grow-1 pushes footer down */}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/car/:id" element={<CarDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<UserSignup />} />
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/admin" element={<Login />} /> 
            <Route path="/dashboard" element={<AdminDashboard />} />
          </Routes>
        </div>

        <Footer /> {/* <--- Add Footer Here */}
        
      </div>
    </Router>
  );
}

export default App;