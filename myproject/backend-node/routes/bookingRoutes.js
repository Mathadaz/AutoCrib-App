const express = require("express");
const router = express.Router();
const {
  createBooking,
  getAllBookings,
  getBookingById,
  getBookingsByEmail,
  updateBookingStatus,
  deleteBooking
} = require("../controllers/bookingController");
const auth = require("../controllers/auth");
// Create a new booking
router.post("/", createBooking);

// Get all bookings
router.get("/", getAllBookings);

// Get booking by ID
router.get("/:id", getBookingById);

// Get bookings by email
router.get("/email/:email", getBookingsByEmail);

// Update booking status
router.patch("/:id/status", updateBookingStatus);

// Delete booking
router.delete("/:id", deleteBooking);

module.exports = router;