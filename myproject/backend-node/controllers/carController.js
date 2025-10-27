const db = require("../db/database");

// Get all cars
const getCars = (req, res) => {
  db.all("SELECT * FROM cars", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

// Add a car with image
const addCar = (req, res) => {
  const { name, brand } = req.body;
  const image = req.file ? req.file.filename : null;

  db.run(
    "INSERT INTO cars (name, brand, image) VALUES (?, ?, ?)",
    [name, brand, image],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Car added", carId: this.lastID, image });
    }
  );
};

module.exports = { getCars, addCar };
