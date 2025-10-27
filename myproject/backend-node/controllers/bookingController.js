const db = require("../db/database");

// Create a new booking
const createBooking = (req, res) => {
  const { car_id, name, email, phone, date, notes } = req.body;

  // Validate required fields
  if (!car_id || !name || !email || !phone || !date) {
    return res.status(400).json({ 
      success: false,
      error: "Missing required fields: car_id, name, email, phone, and date are required" 
    });
  }

  // Validate email format
  const emailRegex = /\S+@\S+\.\S+/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      error: "Invalid email format"
    });
  }

  const query = `INSERT INTO bookings (car_id, name, email, phone, date, notes) VALUES (?, ?, ?, ?, ?, ?)`;

  db.run(query, [car_id, name, email, phone, date, notes || ""], function (err) {
    if (err) {
      console.error("Booking creation error:", err);
      return res.status(500).json({ 
        success: false,
        error: "Failed to create booking" 
      });
    }

    res.status(201).json({ 
      success: true,
      message: "Booking created successfully",
      booking: { 
        id: this.lastID, 
        car_id, 
        name, 
        email, 
        phone, 
        date, 
        notes: notes || "",
        created_at: new Date().toISOString()
      }
    });
  });
};

// Get all bookings
const getAllBookings = (req, res) => {
  const query = `
    SELECT 
      b.*,
      c.brand,
      c.name as car_name,
      c.price_per_day,
      c.image_url
    FROM bookings b
    LEFT JOIN cars c ON b.car_id = c.id
    ORDER BY b.created_at DESC
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      console.error("Get bookings error:", err);
      return res.status(500).json({ 
        success: false,
        error: "Failed to fetch bookings" 
      });
    }

    res.json({
      success: true,
      bookings: rows,
      count: rows.length
    });
  });
};

// Get booking by ID
const getBookingById = (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT 
      b.*,
      c.brand,
      c.name as car_name,
      c.price_per_day,
      c.image_url,
      c.features
    FROM bookings b
    LEFT JOIN cars c ON b.car_id = c.id
    WHERE b.id = ?
  `;

  db.get(query, [id], (err, row) => {
    if (err) {
      console.error("Get booking error:", err);
      return res.status(500).json({ 
        success: false,
        error: "Failed to fetch booking" 
      });
    }

    if (!row) {
      return res.status(404).json({ 
        success: false,
        error: "Booking not found" 
      });
    }

    res.json({
      success: true,
      booking: row
    });
  });
};

// Get bookings by email
const getBookingsByEmail = (req, res) => {
  const { email } = req.params;

  const query = `
    SELECT 
      b.*,
      c.brand,
      c.name as car_name,
      c.price_per_day,
      c.image_url,
      c.features
    FROM bookings b
    LEFT JOIN cars c ON b.car_id = c.id
    WHERE b.email = ?
    ORDER BY b.created_at DESC
  `;

  db.all(query, [email], (err, rows) => {
    if (err) {
      console.error("Get bookings by email error:", err);
      return res.status(500).json({ 
        success: false,
        error: "Failed to fetch bookings" 
      });
    }

    res.json({
      success: true,
      bookings: rows,
      count: rows.length
    });
  });
};

// Update booking status
const updateBookingStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ 
      success: false,
      error: "Status is required" 
    });
  }

  const validStatuses = ["pending", "confirmed", "active", "completed", "cancelled"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ 
      success: false,
      error: "Invalid status. Must be one of: pending, confirmed, active, completed, cancelled" 
    });
  }

  const query = `UPDATE bookings SET status = ? WHERE id = ?`;

  db.run(query, [status, id], function (err) {
    if (err) {
      console.error("Update booking error:", err);
      return res.status(500).json({ 
        success: false,
        error: "Failed to update booking" 
      });
    }

    if (this.changes === 0) {
      return res.status(404).json({ 
        success: false,
        error: "Booking not found" 
      });
    }

    res.json({
      success: true,
      message: "Booking status updated successfully"
    });
  });
};

// Delete booking
const deleteBooking = (req, res) => {
  const { id } = req.params;

  const query = `DELETE FROM bookings WHERE id = ?`;

  db.run(query, [id], function (err) {
    if (err) {
      console.error("Delete booking error:", err);
      return res.status(500).json({ 
        success: false,
        error: "Failed to delete booking" 
      });
    }

    if (this.changes === 0) {
      return res.status(404).json({ 
        success: false,
        error: "Booking not found" 
      });
    }

    res.json({
      success: true,
      message: "Booking deleted successfully"
    });
  });
};

module.exports = {
  createBooking,
  getAllBookings,
  getBookingById,
  getBookingsByEmail,
  updateBookingStatus,
  deleteBooking
};