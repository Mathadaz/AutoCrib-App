const express = require("express");
const router = express.Router();
const db = require("../db/database");

// Get all cars
router.get("/", (req, res) => {
  db.all("SELECT * FROM cars", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    
    console.log("📊 Cars in database:", rows.length);
    res.json(rows);
  });
});

// Add a new car
router.post("/", (req, res) => {
  console.log("📥 Received car data:", req.body);
  
  const { name, brand, price_per_day, image } = req.body;
  
  if (!name || !brand || !price_per_day) {
    return res.status(400).json({ error: "Name, brand, and price are required" });
  }

  // Validate price is a number
  const price = parseFloat(price_per_day);
  if (isNaN(price) || price <= 0) {
    return res.status(400).json({ error: "Price must be a positive number" });
  }

  // Use image_url column (matches your database schema)
  const query = "INSERT INTO cars (name, brand, price_per_day, image_url) VALUES (?, ?, ?, ?)";
  
  db.run(query, [name, brand, price, image || null], function (err) {
    if (err) {
      console.error("❌ Database error:", err);
      return res.status(500).json({ error: err.message });
    }
    
    console.log("✅ Car added successfully with ID:", this.lastID);
    res.json({ 
      id: this.lastID, 
      message: "Car added successfully",
      name: name,
      brand: brand,
      price_per_day: price,
      image_url: image || null
    });
  });
});

// Update a car
router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { name, brand, price_per_day, image } = req.body;

  // Use image_url column
  const query = "UPDATE cars SET name = ?, brand = ?, price_per_day = ?, image_url = ? WHERE id = ?";
  db.run(query, [name, brand, price_per_day, image, id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Car updated" });
  });
});

// Delete a car
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM cars WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Car deleted" });
  });
});

// Check table schema
router.get("/schema", (req, res) => {
  db.all("PRAGMA table_info(cars)", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    console.log("📋 Cars table schema:", rows);
    res.json(rows);
  });
});

module.exports = router;