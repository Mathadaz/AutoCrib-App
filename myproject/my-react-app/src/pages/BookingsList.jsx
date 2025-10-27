// pages/BookingsList.js
import React, { useState, useEffect } from "react";
import "./pages.css";

const BookingsList = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:8000/api/bookings");
      const data = await response.json();
      
      if (response.ok) {
        // Ensure data is an array
        setBookings(Array.isArray(data) ? data : []);
      } else {
        setError(data.error || "Failed to fetch bookings");
        setBookings([]);
      }
    } catch (err) {
      setError("Failed to connect to server");
      console.error("Error fetching bookings:", err);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateBookingStatus = async (bookingId, newStatus) => {
    try {
      const response = await fetch(`http://localhost:8000/api/bookings/${bookingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (response.ok) {
        const updatedBooking = await response.json();
        setBookings(bookings.map(booking => 
          booking.id === bookingId ? updatedBooking : booking
        ));
        alert("Booking status updated successfully");
      } else {
        const data = await response.json();
        alert(data.error || "Failed to update booking");
      }
    } catch (err) {
      alert("Failed to update booking");
      console.error("Error updating booking:", err);
    }
  };

  const deleteBooking = async (bookingId) => {
    if (window.confirm("Are you sure you want to delete this booking?")) {
      try {
        const response = await fetch(`http://localhost:8000/api/bookings/${bookingId}`, {
          method: "DELETE",
        });
        
        if (response.ok) {
          setBookings(bookings.filter(booking => booking.id !== bookingId));
          alert("Booking deleted successfully");
        } else {
          const data = await response.json();
          alert(data.error || "Failed to delete booking");
        }
      } catch (err) {
        alert("Failed to delete booking");
        console.error("Error deleting booking:", err);
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      pending: "status-pending",
      confirmed: "status-confirmed",
      active: "status-active",
      completed: "status-completed",
      cancelled: "status-cancelled",
    };
    
    return (
      <span className={`status-badge ${statusColors[status] || "status-pending"}`}>
        {status?.charAt(0).toUpperCase() + status?.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">Loading bookings...</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Bookings Management</h1>
        <p>View and manage all car bookings</p>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchBookings} className="retry-btn">Retry</button>
        </div>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Car</th>
              <th>Pickup Date</th>
              <th>Return Date</th>
              <th>Total Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr>
                <td colSpan="8" className="no-data">
                  No bookings found
                </td>
              </tr>
            ) : (
              bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>#{booking.id}</td>
                  <td>
                    <div className="user-info">
                      <div className="avatar small">
                        {booking.user?.firstName?.charAt(0)}{booking.user?.lastName?.charAt(0)}
                      </div>
                      <div>
                        <div className="user-name">
                          {booking.user?.firstName} {booking.user?.lastName}
                        </div>
                        <div className="user-email">{booking.user?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="car-info">
                      <div className="car-name">{booking.car?.make} {booking.car?.model}</div>
                      <div className="car-details">{booking.car?.year} • {booking.car?.color}</div>
                    </div>
                  </td>
                  <td>
                    {booking.pickupDate 
                      ? new Date(booking.pickupDate).toLocaleDateString()
                      : "N/A"
                    }
                  </td>
                  <td>
                    {booking.returnDate 
                      ? new Date(booking.returnDate).toLocaleDateString()
                      : "N/A"
                    }
                  </td>
                  <td>${booking.totalPrice?.toFixed(2) || "0.00"}</td>
                  <td>{getStatusBadge(booking.status)}</td>
                  <td>
                    <div className="action-buttons">
                      <select 
                        value={booking.status}
                        onChange={(e) => updateBookingStatus(booking.id, e.target.value)}
                        className="status-select"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button 
                        className="btn danger small"
                        onClick={() => deleteBooking(booking.id)}
                        title="Delete Booking"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="stats-bar">
        <div className="stat">
          <span className="stat-number">{bookings.length}</span>
          <span className="stat-label">Total Bookings</span>
        </div>
        <div className="stat">
          <span className="stat-number">
            {bookings.filter(b => b.status === 'pending').length}
          </span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat">
          <span className="stat-number">
            {bookings.filter(b => b.status === 'confirmed').length}
          </span>
          <span className="stat-label">Confirmed</span>
        </div>
        <div className="stat">
          <span className="stat-number">
            {bookings.filter(b => b.status === 'active').length}
          </span>
          <span className="stat-label">Active</span>
        </div>
        <div className="stat">
          <span className="stat-number">
            {bookings.filter(b => b.status === 'completed').length}
          </span>
          <span className="stat-label">Completed</span>
        </div>
      </div>
    </div>
  );
};

export default BookingsList;