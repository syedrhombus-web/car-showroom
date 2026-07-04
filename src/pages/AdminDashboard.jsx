import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { 
  Table, Button, Form, Modal, Container, ProgressBar, 
  Toast, ToastContainer, Row, Col, InputGroup, Badge, Tabs, Tab 
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  // --- STATE MANAGEMENT ---
  const [key, setKey] = useState('inventory');
  
  // Data States
  const [cars, setCars] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [currentAdminUser, setCurrentAdminUser] = useState('');

  // Inventory Logic
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Modals
  const [showCarModal, setShowCarModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  
  // Forms
  const [formData, setFormData] = useState({ 
    make: '', model: '', year: '', price: '', description: '', image: null 
  });
  const [editingId, setEditingId] = useState(null);
  const [settingsData, setSettingsData] = useState({ username: '', newPassword: '', confirmPassword: '' });

  // UI States
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // --- INITIAL LOAD ---
  useEffect(() => {
    const token = localStorage.getItem('token');
    // Strict check: Must have token AND be an admin
    const role = localStorage.getItem('role');
    
    if (!token || role !== 'admin') {
        navigate('/login');
    } else {
        fetchCars();
        fetchAdminInfo(token);
        fetchInquiries();
    }
  }, [navigate]);

  // --- API CALLS ---
  const fetchCars = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/cars');
      setCars(res.data);
    } catch (err) { console.error("Error fetching cars"); }
  };

  const fetchInquiries = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/inquiries');
      setInquiries(res.data);
    } catch (err) { console.error("Error fetching inquiries"); }
  };

  const fetchAdminInfo = async (token) => {
      try {
          const res = await axios.get('http://localhost:5000/api/admin/me', {
              headers: { 'x-auth-token': token }
          });
          setCurrentAdminUser(res.data.username);
          setSettingsData(prev => ({ ...prev, username: res.data.username }));
      } catch (err) { console.error("Error fetching admin info"); }
  };

  // --- HANDLERS ---
  const notify = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
  };

  // --- 🔥 FIXED LOGOUT FUNCTION ---
  const handleLogout = () => {
      localStorage.clear(); // Wipes Token, Role, AND Username
      navigate('/login');   // Clean redirect to unified login
  };

  // 1. INVENTORY HANDLERS
  const filteredCars = cars.filter(car => {
    const carData = `${car.make} ${car.model} ${car.year} ${car.price}`.toLowerCase();
    const searchWords = searchTerm.toLowerCase().split(' ').filter(word => word.trim() !== '');
    
    return searchWords.every(word => carData.includes(word));
  });

  useEffect(() => { setCurrentPage(1); }, [searchTerm]);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCars.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCars.length / itemsPerPage);
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const getPaginationGroup = () => {
    if (totalPages <= 7) return Array.from({length: totalPages}, (_, i) => i + 1);
    if (currentPage <= 4) return [1, 2, 3, 4, 5, '...', totalPages];
    if (currentPage >= totalPages - 3) return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  const handleDeleteCar = async (id) => {
    if(window.confirm('Delete this car?')) {
      try {
        await axios.delete(`http://localhost:5000/api/cars/${id}`);
        notify("Car deleted", "danger");
        fetchCars();
      } catch (error) { notify("Error deleting car", "danger"); }
    }
  };

  const handleEditClick = (car) => {
    setEditingId(car._id);
    setFormData({ ...car, image: null });
    setShowCarModal(true);
  };

  const resetForm = () => {
    setFormData({ make: '', model: '', year: '', price: '', description: '', image: null });
    setEditingId(null);
    setShowCarModal(false);
  };

  const handleCarSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach(key => {
        if (key === 'image' && !formData[key]) return; 
        data.append(key, formData[key]);
    });

    try {
        if (editingId) {
            await axios.put(`http://localhost:5000/api/cars/${editingId}`, data);
            notify("Vehicle updated!");
        } else {
            await axios.post('http://localhost:5000/api/cars', data);
            notify("Vehicle added!");
        }
        resetForm();
        fetchCars();
    } catch (error) { notify("Error saving data", "danger"); }
  };

  const handleCSVUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true); setProgress(0);
    const csvData = new FormData();
    csvData.append('file', file);

    try {
      const res = await axios.post('http://localhost:5000/api/cars/import', csvData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (p) => setProgress(Math.round((p.loaded * 100) / p.total))
      });
      setTimeout(() => { setUploading(false); notify(`Imported ${res.data.count} cars`); fetchCars(); }, 800);
    } catch (err) { setUploading(false); notify("CSV Import Failed", "danger"); }
  };

  // 2. INQUIRY HANDLERS
  const handleDeleteInquiry = async (id) => {
      if(window.confirm("Delete this message?")) {
          try {
              await axios.delete(`http://localhost:5000/api/inquiries/${id}`);
              notify("Message deleted", "danger");
              fetchInquiries();
          } catch (error) { notify("Error deleting message", "danger"); }
      }
  };

  // 3. SETTINGS HANDLERS
  const handleSettingsChange = async (e) => {
    e.preventDefault();
    if (settingsData.newPassword && settingsData.newPassword !== settingsData.confirmPassword) {
        notify("Passwords do not match!", "danger");
        return;
    }
    try {
        const token = localStorage.getItem('token');
        const updatePayload = { newUsername: settingsData.username };
        if (settingsData.newPassword) updatePayload.newPassword = settingsData.newPassword;

        const res = await axios.put('http://localhost:5000/api/admin/update-credentials', updatePayload, {
            headers: { 'x-auth-token': token }
        });

        notify(res.data.message);
        setCurrentAdminUser(res.data.newUsername || settingsData.username);
        setShowSettingsModal(false);
        
        if (settingsData.newPassword) {
            notify("Password changed. Please login again.");
            setTimeout(handleLogout, 1500);
        }
    } catch (err) { notify("Failed to update settings", "danger"); }
  };

  return (
    <Container className="pt-5 mt-4 position-relative pb-5">
      <ToastContainer position="top-end" className="p-3" style={{zIndex: 9999}}>
        <Toast show={showToast} onClose={() => setShowToast(false)} delay={3000} autohide bg={toastType}>
          <Toast.Header><strong className="me-auto">{toastType === 'success' ? '✅ Success' : '⚠️ Error'}</strong></Toast.Header>
          <Toast.Body className={toastType === 'success' ? 'text-dark' : 'text-white'}>{toastMessage}</Toast.Body>
        </Toast>
      </ToastContainer>

      {uploading && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center" style={{background: 'rgba(0,0,0,0.85)', zIndex: 1050}}>
           <h3 className="text-white mb-3">🚀 Importing Database...</h3>
           <div className="w-50"><ProgressBar animated now={progress} label={`${progress}%`} variant="info" style={{height: '25px'}} /></div>
        </div>
      )}

      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 text-white">
        <div>
            <h2>🔧 Admin Dashboard</h2>
            <small className="text-info">Logged in as: <strong>{currentAdminUser}</strong></small>
        </div>
        <div className="d-flex gap-2">
           <Button variant="outline-light" size="sm" onClick={() => setShowSettingsModal(true)}>⚙️ Settings</Button>
           <Button variant="outline-danger" size="sm" onClick={handleLogout}>🚪 Logout</Button>
        </div>
      </div>

      <Tabs activeKey={key} onSelect={(k) => setKey(k)} className="mb-4 glass-tabs">
        
        {/* TAB 1: INVENTORY */}
        <Tab eventKey="inventory" title="🚗 Inventory">
            <Row className="mb-4 gy-2">
                <Col md={6}>
                    <InputGroup>
                        <InputGroup.Text style={{background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white'}}>🔍</InputGroup.Text>
                        <Form.Control 
                            type="text" placeholder="Search inventory..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: 'white' }}
                        />
                    </InputGroup>
                </Col>
                <Col md={6} className="d-flex justify-content-end gap-2">
                   <input type="file" accept=".csv" ref={fileInputRef} style={{ display: 'none' }} onChange={handleCSVUpload} />
                   <Button variant="outline-info" onClick={() => { if(fileInputRef.current) fileInputRef.current.value = ""; fileInputRef.current.click(); }}>📄 Import CSV</Button>
                   <Button onClick={() => { resetForm(); setShowCarModal(true); }} className="btn-neon">+ Add Car</Button>
                </Col>
            </Row>

            <div className="table-responsive">
                <Table hover variant="dark" className="glass-card align-middle">
                    <thead><tr><th>Make</th><th>Model</th><th>Year</th><th>Price</th><th>Actions</th></tr></thead>
                    <tbody>
                    {currentItems.length > 0 ? (
                        currentItems.map(car => (
                        <tr key={car._id}>
                            <td>{car.make}</td><td>{car.model}</td><td><Badge bg="info">{car.year}</Badge></td><td>${car.price.toLocaleString()}</td>
                            <td>
                                <Button variant="outline-warning" size="sm" className="me-2" onClick={() => handleEditClick(car)}>Edit</Button>
                                <Button variant="outline-danger" size="sm" onClick={() => handleDeleteCar(car._id)}>Delete</Button>
                            </td>
                        </tr>
                        ))
                    ) : (<tr><td colSpan="5" className="text-center py-4 text-muted">No results found</td></tr>)}
                    </tbody>
                </Table>
            </div>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="d-flex justify-content-center mt-4 align-items-center gap-2">
                  <Button variant="outline-info" disabled={currentPage === 1} onClick={() => paginate(currentPage - 1)} style={{ borderRadius: '50%', width: '35px', height: '35px', padding: 0 }}>&lt;</Button>
                  {getPaginationGroup().map((item, index) => (
                    <Button key={index} onClick={() => typeof item === 'number' ? paginate(item) : null} disabled={item === '...'}
                      className={currentPage === item ? 'btn-neon active' : ''}
                      style={{
                        background: currentPage === item ? '#00d2ff' : 'transparent', color: currentPage === item ? 'black' : 'white',
                        border: item === '...' ? 'none' : (currentPage === item ? '1px solid #00d2ff' : '1px solid rgba(255,255,255,0.3)'),
                        width: '35px', height: '35px', borderRadius: '50%'
                      }}
                    >{item}</Button>
                  ))}
                  <Button variant="outline-info" disabled={currentPage === totalPages} onClick={() => paginate(currentPage + 1)} style={{ borderRadius: '50%', width: '35px', height: '35px', padding: 0 }}>&gt;</Button>
                </div>
            )}
        </Tab>

        {/* TAB 2: INQUIRIES */}
        <Tab eventKey="messages" title={`📩 Inquiries (${inquiries.length})`}>
            <div className="table-responsive">
                <Table hover variant="dark" className="glass-card align-middle">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Customer</th>
                            <th>Vehicle Interest</th>
                            <th>Message</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {inquiries.length === 0 ? (
                            <tr><td colSpan="5" className="text-center py-4 text-muted">No messages yet.</td></tr>
                        ) : (
                            inquiries.map(inq => (
                                <tr key={inq._id}>
                                    {/* Bright white text for date visibility */}
                                    <td className="text-white" style={{fontSize: '0.9rem'}}>
                                        {new Date(inq.date).toLocaleDateString()}
                                    </td>
                                    <td>
                                        <div className="fw-bold">{inq.name}</div>
                                        <div className="text-info small">{inq.email}</div>
                                    </td>
                                    <td>
                                        {inq.carId ? (
                                            <div className="d-flex align-items-center gap-2">
                                                <img 
                                                  src={inq.carId.image && inq.carId.image.startsWith('http') 
                                                    ? inq.carId.image 
                                                    : (inq.carId.image ? `http://localhost:5000/uploads/${inq.carId.image}` : 'https://via.placeholder.com/50')} 
                                                  alt="car"
                                                  style={{width: '60px', height: '40px', objectFit: 'cover', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)'}}
                                                />
                                                <div>
                                                    <div style={{fontSize: '0.9rem'}}>{inq.carId.make} {inq.carId.model}</div>
                                                    <Badge bg="dark" className="border border-secondary">${inq.carId.price.toLocaleString()}</Badge>
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-muted fst-italic">
                                                🚫 Car Deleted <br/>
                                                <small>({inq.carName})</small>
                                            </span>
                                        )}
                                    </td>
                                    <td style={{maxWidth: '300px'}} className="text-truncate" title={inq.message}>
                                        {inq.message}
                                    </td>
                                    <td>
                                        <Button variant="outline-danger" size="sm" onClick={() => handleDeleteInquiry(inq._id)}>Delete</Button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </Table>
            </div>
        </Tab>

      </Tabs>

      {/* MODALS */}
      <Modal show={showCarModal} onHide={resetForm} centered>
        <Modal.Header closeButton className="bg-dark text-white"><Modal.Title>{editingId ? "Edit Vehicle" : "Add New Vehicle"}</Modal.Title></Modal.Header>
        <Modal.Body className="bg-dark text-white">
          <Form onSubmit={handleCarSubmit}>
            <Row><Col><Form.Control placeholder="Make" className="mb-3" value={formData.make} onChange={e => setFormData({...formData, make: e.target.value})} /></Col>
            <Col><Form.Control placeholder="Model" className="mb-3" value={formData.model} onChange={e => setFormData({...formData, model: e.target.value})} /></Col></Row>
            <Row><Col><Form.Control type="number" placeholder="Year" className="mb-3" value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})} /></Col>
            <Col><Form.Control type="number" placeholder="Price" className="mb-3" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} /></Col></Row>
            <Form.Control as="textarea" placeholder="Description" className="mb-3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            <Form.Group className="mb-3"><Form.Label>Image</Form.Label><Form.Control type="file" onChange={e => setFormData({...formData, image: e.target.files[0]})} /></Form.Group>
            <Button type="submit" className="btn-neon w-100">{editingId ? "Update" : "Add"}</Button>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={showSettingsModal} onHide={() => setShowSettingsModal(false)} centered>
        <Modal.Header closeButton className="bg-dark text-white"><Modal.Title>Admin Settings</Modal.Title></Modal.Header>
        <Modal.Body className="bg-dark text-white">
            <Form onSubmit={handleSettingsChange}>
                <Form.Group className="mb-3"><Form.Label>Username</Form.Label><Form.Control type="text" value={settingsData.username} onChange={e => setSettingsData({...settingsData, username: e.target.value})} required /></Form.Group>
                <hr className="border-secondary" />
                <Form.Label className="text-muted"><small>Leave blank to keep current password</small></Form.Label>
                <Form.Group className="mb-3"><Form.Label>New Password</Form.Label><Form.Control type="password" placeholder="New Password" value={settingsData.newPassword} onChange={e => setSettingsData({...settingsData, newPassword: e.target.value})} /></Form.Group>
                {settingsData.newPassword && (<Form.Group className="mb-3"><Form.Label>Confirm New Password</Form.Label><Form.Control type="password" placeholder="Confirm Password" value={settingsData.confirmPassword} onChange={e => setSettingsData({...settingsData, confirmPassword: e.target.value})} required /></Form.Group>)}
                <Button type="submit" className="btn-neon w-100">Save Changes</Button>
            </Form>
        </Modal.Body>
      </Modal>

    </Container>
  );
};

export default AdminDashboard;