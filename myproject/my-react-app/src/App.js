import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import InsertCars from "./pages/InsertCars";
import CarsList from "./pages/CarsList";
import UsersList from "./pages/UsersList";
import BookingsList from "./pages/BookingsList";
import "./App.css";
import AutoCrib from "./components/AutoCrib Logo.png";

function App() {
  return (
    <Router>
      <div className="App">
        {/* Navigation Bar */}
        <nav className="navbar">
          <div className="nav-container">
            <div className="nav-logo">
              <img src={AutoCrib} alt="AutoCrib Logo" className="logo-icon" />
              <span className="logo-text">AutoCrib Admin</span>
            </div>
            <div className="nav-links">
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/insert" className="nav-link">Add Car</Link>
              <Link to="/cars" className="nav-link">View Cars</Link>
              <Link to="/users" className="nav-link">Users</Link>
              <Link to="/bookings" className="nav-link">Bookings</Link>
            </div>
          </div>
        </nav>

        <Routes>
          {/* Home Page (Welcome Screen) */}
          <Route
            path="/"
            element={
              <div className="welcome-container">
                <header className="welcome-header">
                  <div className="welcome-hero">
                    <h1>Welcome to AutoCrib Admin</h1>
                    <p className="welcome-subtitle">
                      Manage your car rental platform with ease
                    </p>
                    
                    <div className="feature-cards">
                      <div className="feature-card">
                        <div className="feature-icon">🚗</div>
                        <h3>Car Management</h3>
                        <p>Add, view, and manage your car inventory</p>
                      </div>
                      <div className="feature-card">
                        <div className="feature-icon">👥</div>
                        <h3>User Management</h3>
                        <p>View and manage registered users</p>
                      </div>
                      <div className="feature-card">
                        <div className="feature-icon">📅</div>
                        <h3>Booking Management</h3>
                        <p>Track and manage all car bookings</p>
                      </div>
                      <div className="feature-card">
                        <div className="feature-icon">🔧</div>
                        <h3>API Testing</h3>
                        <p>Test all your backend endpoints</p>
                      </div>
                    </div>

                    <div className="action-buttons">
                      <Link to="/insert">
                        <button className="btn primary">
                          Add New Car
                        </button>
                      </Link>
                      <Link to="/cars">
                        <button className="btn secondary">
                          View All Cars
                        </button>
                      </Link>
                      <Link to="/users">
                        <button className="btn secondary">
                          Manage Users
                        </button>
                      </Link>
                      <Link to="/bookings">
                        <button className="btn secondary">
                          View Bookings
                        </button>
                      </Link>
                    </div>

                    <div className="api-info">
                      <h3>API Endpoints</h3>
                      <div className="endpoints-list">
                        <div className="endpoint">
                          <span className="method get">GET</span>
                          <code>/api/cars</code>
                          <span>Get all cars</span>
                        </div>
                        <div className="endpoint">
                          <span className="method post">POST</span>
                          <code>/api/cars</code>
                          <span>Add new car with image</span>
                        </div>
                        <div className="endpoint">
                          <span className="method get">GET</span>
                          <code>/api/users</code>
                          <span>Get all users</span>
                        </div>
                        <div className="endpoint">
                          <span className="method get">GET</span>
                          <code>/api/bookings</code>
                          <span>Get all bookings</span>
                        </div>
                        <div className="endpoint">
                          <span className="method post">POST</span>
                          <code>/api/bookings</code>
                          <span>Create new booking</span>
                        </div>
                        <div className="endpoint">
                          <span className="method put">PUT</span>
                          <code>/api/bookings/:id</code>
                          <span>Update booking status</span>
                        </div>
                        <div className="endpoint">
                          <span className="method delete">DELETE</span>
                          <code>/api/cars/:id</code>
                          <span>Delete a car</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </header>
              </div>
            }
          />

          {/* Insert Cars Page */}
          <Route path="/insert" element={<InsertCars />} />
          
          {/* Cars List Page */}
          <Route path="/cars" element={<CarsList />} />
          
          {/* Users List Page */}
          <Route path="/users" element={<UsersList />} />
          
          {/* Bookings List Page */}
          <Route path="/bookings" element={<BookingsList />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;