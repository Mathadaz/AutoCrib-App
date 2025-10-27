import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const CarsList = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBrand, setFilterBrand] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [selectedCar, setSelectedCar] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/cars');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setCars(data);
      setError('');
    } catch (error) {
      setError('Failed to fetch cars: ' + error.message);
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (carId, carName) => {
    if (window.confirm(`Are you sure you want to delete "${carName}"? This action cannot be undone.`)) {
      try {
        const response = await fetch(`http://localhost:8000/api/cars/${carId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('admin_token') || ''}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          setCars(cars.filter(car => car.id !== carId));
          showNotification('Car deleted successfully', 'success');
          if (showModal && selectedCar?.id === carId) {
            closeCarDetails();
          }
        } else {
          const result = await response.json();
          showNotification('Error: ' + (result.error || 'Failed to delete car'), 'error');
        }
      } catch (error) {
        showNotification('Network error: ' + error.message, 'error');
      }
    }
  };

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const openCarDetails = (car) => {
    setSelectedCar(car);
    setShowModal(true);
  };

  const closeCarDetails = () => {
    setShowModal(false);
    setTimeout(() => setSelectedCar(null), 300);
  };

  const filteredAndSortedCars = cars
    .filter(car => {
      const matchesSearch = car.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           car.brand.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBrand = !filterBrand || car.brand === filterBrand;
      return matchesSearch && matchesBrand;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'brand':
          return a.brand.localeCompare(b.brand);
        case 'price-high':
          return b.price_per_day - a.price_per_day;
        case 'price-low':
          return a.price_per_day - b.price_per_day;
        default:
          return 0;
      }
    });

  const uniqueBrands = [...new Set(cars.map(car => car.brand))];

  if (loading) {
    return (
      <div className="cars-list-container">
        <style>
          {`
            .cars-list-container {
              min-height: 100vh;
              background: linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%);
              padding: 40px 20px;
              font-family: 'Inter', sans-serif;
            }
            
            .loading-container {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 60vh;
              color: white;
            }
            
            .loading-spinner {
              width: 50px;
              height: 50px;
              border: 4px solid rgba(16, 185, 129, 0.3);
              border-top: 4px solid #10b981;
              border-radius: 50%;
              animation: spin 1s linear infinite;
              margin-bottom: 20px;
            }
            
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }

            .loading-text {
              font-size: 1.1rem;
              color: rgba(255, 255, 255, 0.9);
            }
          `}
        </style>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading cars inventory...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
          
          .cars-list-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%);
            padding: 40px 20px;
            font-family: 'Inter', sans-serif;
          }

          .page-wrapper {
            max-width: 1200px;
            margin: 0 auto;
          }

          .page-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 2rem;
          }

          .header-content h1 {
            color: #10b981;
            font-size: 2.5rem;
            margin-bottom: 0.5rem;
            font-weight: 700;
            letter-spacing: -0.5px;
          }

          .header-subtitle {
            color: rgba(255, 255, 255, 0.7);
            font-size: 1.1rem;
            font-weight: 400;
          }

          .btn {
            padding: 12px 24px;
            border: none;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s ease;
            font-family: 'Inter', sans-serif;
            font-size: 0.95rem;
          }

          .btn-primary {
            background: #10b981;
            color: white;
          }

          .btn-primary:hover {
            background: #059669;
            transform: translateY(-1px);
            box-shadow: 0 10px 25px rgba(16, 185, 129, 0.3);
          }

          .controls-section {
            background: rgba(255, 255, 255, 0.98);
            padding: 1.5rem;
            border-radius: 12px;
            margin-bottom: 2rem;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          }

          .controls-grid {
            display: grid;
            grid-template-columns: 2fr 1fr 1fr auto;
            gap: 1rem;
            align-items: center;
          }

          .search-wrapper {
            position: relative;
          }

          .search-icon {
            position: absolute;
            left: 14px;
            top: 50%;
            transform: translateY(-50%);
            color: #9ca3af;
            font-size: 1.1rem;
          }

          .control-input {
            width: 100%;
            padding: 12px 12px 12px 44px;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            font-size: 14px;
            transition: all 0.3s ease;
            font-family: 'Inter', sans-serif;
            background: white;
          }

          .control-input:focus {
            outline: none;
            border-color: #10b981;
            box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
          }

          .control-select {
            width: 100%;
            padding: 12px 14px;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            font-size: 14px;
            transition: all 0.3s ease;
            font-family: 'Inter', sans-serif;
            background: white;
            cursor: pointer;
          }

          .control-select:focus {
            outline: none;
            border-color: #10b981;
            box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
          }

          .btn-refresh {
            background: #f3f4f6;
            color: #374151;
            padding: 12px 16px;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s ease;
            font-size: 1.2rem;
          }

          .btn-refresh:hover {
            background: #e5e7eb;
            transform: translateY(-1px);
          }

          .stats-bar {
            display: flex;
            justify-content: space-between;
            margin-top: 1rem;
            padding-top: 1rem;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 0.9rem;
          }

          .stats-info {
            display: flex;
            gap: 1rem;
          }

          .cars-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
            gap: 2rem;
          }

          .car-card {
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
            transition: all 0.3s ease;
            cursor: pointer;
          }

          .car-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12);
          }

          .car-image-wrapper {
            position: relative;
            width: 100%;
            height: 220px;
            overflow: hidden;
            background: linear-gradient(135deg, #10b981, #059669);
          }

          .car-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform 0.3s ease;
          }

          .car-card:hover .car-image {
            transform: scale(1.05);
          }

          .car-image-placeholder {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 4rem;
            color: white;
            background: linear-gradient(135deg, #10b981, #059669);
          }

          .car-overlay-info {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            padding: 1rem;
            background: linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, transparent 100%);
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .car-price-badge {
            background: #10b981;
            padding: 6px 14px;
            border-radius: 6px;
            font-weight: 700;
            font-size: 0.9rem;
            color: white;
          }

          .car-premium-badge {
            background: #f59e0b;
            padding: 4px 10px;
            border-radius: 6px;
            font-size: 0.75rem;
            color: white;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .car-content {
            padding: 1.5rem;
          }

          .car-title {
            font-size: 1.25rem;
            font-weight: 700;
            color: #1f2937;
            margin-bottom: 0.5rem;
          }

          .car-brand {
            color: #10b981;
            font-weight: 600;
            margin-bottom: 1rem;
            font-size: 0.95rem;
          }

          .car-description {
            color: #6b7280;
            font-size: 0.9rem;
            line-height: 1.5;
            margin-bottom: 1rem;
          }

          .car-actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 0.75rem;
            padding: 0 1.5rem 1.5rem;
          }

          .btn-details {
            background: #3b82f6;
            color: white;
            padding: 10px 16px;
            border: none;
            border-radius: 6px;
            font-size: 0.9rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
          }

          .btn-details:hover {
            background: #2563eb;
            transform: translateY(-1px);
          }

          .btn-delete {
            background: #ef4444;
            color: white;
            padding: 10px 16px;
            border: none;
            border-radius: 6px;
            font-size: 0.9rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
          }

          .btn-delete:hover {
            background: #dc2626;
            transform: translateY(-1px);
          }

          .empty-state {
            text-align: center;
            padding: 4rem 2rem;
            background: rgba(255, 255, 255, 0.98);
            border-radius: 12px;
            max-width: 500px;
            margin: 2rem auto;
          }

          .empty-icon {
            width: 80px;
            height: 80px;
            margin: 0 auto 1.5rem;
            background: #10b981;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 2.5rem;
            color: white;
          }

          .empty-state h2 {
            color: #1f2937;
            margin-bottom: 1rem;
            font-size: 1.5rem;
          }

          .empty-state p {
            color: #6b7280;
            margin-bottom: 2rem;
            line-height: 1.6;
          }

          .error-alert {
            background: #fee2e2;
            color: #991b1b;
            padding: 1rem 1.25rem;
            border-radius: 8px;
            margin-bottom: 2rem;
            text-align: center;
            border-left: 4px solid #ef4444;
            font-weight: 500;
          }

          .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.75);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            padding: 20px;
            animation: fadeIn 0.3s ease-out;
          }

          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          .modal-content {
            background: white;
            border-radius: 12px;
            padding: 0;
            max-width: 550px;
            width: 100%;
            max-height: 90vh;
            overflow-y: auto;
            animation: slideUp 0.3s ease-out;
            position: relative;
          }

          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .modal-close {
            position: absolute;
            top: 1rem;
            right: 1rem;
            background: rgba(0, 0, 0, 0.5);
            border: none;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            font-size: 1.5rem;
            cursor: pointer;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10;
            transition: all 0.3s ease;
          }

          .modal-close:hover {
            background: rgba(0, 0, 0, 0.7);
          }

          .modal-image {
            width: 100%;
            height: 300px;
            object-fit: cover;
          }

          .modal-image-placeholder {
            width: 100%;
            height: 300px;
            background: linear-gradient(135deg, #10b981, #059669);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 5rem;
            color: white;
          }

          .modal-body {
            padding: 2rem;
          }

          .modal-title {
            font-size: 1.75rem;
            font-weight: 700;
            color: #1f2937;
            margin-bottom: 0.5rem;
          }

          .modal-brand {
            color: #10b981;
            font-weight: 600;
            margin-bottom: 1rem;
            font-size: 1.1rem;
          }

          .modal-price {
            font-size: 1.75rem;
            font-weight: 700;
            color: #10b981;
            margin-bottom: 1.5rem;
          }

          .modal-section {
            margin-bottom: 1.5rem;
          }

          .modal-section h4 {
            color: #374151;
            margin-bottom: 0.5rem;
            font-weight: 600;
            font-size: 1rem;
          }

          .modal-section p {
            color: #6b7280;
            line-height: 1.6;
          }

          .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 14px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 2000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideInRight 0.3s ease-out;
            max-width: 400px;
          }

          @keyframes slideInRight {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }

          .notification.success {
            background: #10b981;
          }

          .notification.error {
            background: #ef4444;
          }

          @media (max-width: 768px) {
            .page-header {
              flex-direction: column;
              gap: 1rem;
              text-align: center;
            }

            .controls-grid {
              grid-template-columns: 1fr;
            }

            .cars-grid {
              grid-template-columns: 1fr;
            }

            .car-actions {
              grid-template-columns: 1fr;
            }

            .stats-bar {
              flex-direction: column;
              gap: 0.5rem;
            }

            .stats-info {
              flex-direction: column;
              gap: 0.5rem;
            }
          }
        `}
      </style>

      <div className="cars-list-container">
        <div className="page-wrapper">
          <div className="page-header">
            <div className="header-content">
              <h1>Car Inventory</h1>
              <p className="header-subtitle">Manage your car collection ({cars.length} cars)</p>
            </div>
            <Link to="/insert" className="btn btn-primary">
              Add New Car
            </Link>
          </div>

          <div className="controls-section">
            <div className="controls-grid">
              <div className="search-wrapper">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  placeholder="Search cars by name or brand..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="control-input"
                />
              </div>

              <select 
                value={filterBrand} 
                onChange={(e) => setFilterBrand(e.target.value)}
                className="control-select"
              >
                <option value="">All Brands</option>
                {uniqueBrands.map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>

              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="control-select"
              >
                <option value="name">Sort by Name</option>
                <option value="brand">Sort by Brand</option>
                <option value="price-high">Price: High to Low</option>
                <option value="price-low">Price: Low to High</option>
              </select>

              <button 
                onClick={fetchCars}
                className="btn-refresh"
                title="Refresh cars list"
              >
                ↻
              </button>
            </div>

            <div className="stats-bar">
              <span>Showing {filteredAndSortedCars.length} of {cars.length} cars</span>
              <div className="stats-info">
                {searchTerm && <span>Search: "{searchTerm}"</span>}
                {filterBrand && <span>Brand: {filterBrand}</span>}
              </div>
            </div>
          </div>

          {error && (
            <div className="error-alert">
              <strong>Error:</strong> {error}
            </div>
          )}

          <div className="cars-grid">
            {filteredAndSortedCars.map((car) => (
              <div 
                key={car.id} 
                className="car-card"
                onClick={() => openCarDetails(car)}
              >
                <div className="car-image-wrapper">
                  {car.image_url ? (
                    <img 
                      src={car.image_url} 
                      alt={car.name}
                      className="car-image"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        const placeholder = e.target.nextElementSibling;
                        if (placeholder) placeholder.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className="car-image-placeholder" style={{ display: car.image_url ? 'none' : 'flex' }}>
                    🚗
                  </div>
                  <div className="car-overlay-info">
                    <span className="car-price-badge">R{car.price_per_day}/day</span>
                    {car.price_per_day > 75 && (
                      <span className="car-premium-badge">Premium</span>
                    )}
                  </div>
                </div>
                
                <div className="car-content">
                  <h3 className="car-title">{car.name}</h3>
                  <p className="car-brand">{car.brand}</p>
                  {car.description && (
                    <p className="car-description">{car.description}</p>
                  )}
                </div>
                
                <div className="car-actions">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      openCarDetails(car);
                    }}
                    className="btn-details"
                  >
                    View Details
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(car.id, car.name);
                    }}
                    className="btn-delete"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredAndSortedCars.length === 0 && !error && (
            <div className="empty-state">
              <div className="empty-icon">🚗</div>
              <h2>No cars found</h2>
              <p>
                {searchTerm || filterBrand 
                  ? "Try adjusting your search criteria or filters"
                  : "Your car collection is empty. Start by adding your first vehicle!"
                }
              </p>
              <Link to="/insert" className="btn btn-primary">
                Add Your First Car
              </Link>
            </div>
          )}

          {showModal && selectedCar && (
            <div className="modal-overlay" onClick={closeCarDetails}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={closeCarDetails}>×</button>
                
                {selectedCar.image_url ? (
                  <img 
                    src={selectedCar.image_url} 
                    alt={selectedCar.name}
                    className="modal-image"
                  />
                ) : (
                  <div className="modal-image-placeholder">🚗</div>
                )}
                
                <div className="modal-body">
                  <h2 className="modal-title">{selectedCar.name}</h2>
                  <p className="modal-brand">{selectedCar.brand}</p>
                  <div className="modal-price">R{selectedCar.price_per_day}/day</div>
                  
                  {selectedCar.description && (
                    <div className="modal-section">
                      <h4>Description</h4>
                      <p>{selectedCar.description}</p>
                    </div>
                  )}
                  
                  <div className="car-actions">
                    <button 
                      onClick={() => handleDelete(selectedCar.id, selectedCar.name)}
                      className="btn-delete"
                    >
                      Delete Car
                    </button>
                    <button 
                      onClick={closeCarDetails}
                      className="btn-details"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {notification && (
            <div className={`notification ${notification.type}`}>
              {notification.message}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CarsList;