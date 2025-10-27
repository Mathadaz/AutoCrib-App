// controllers/authController.js
const db = require("../db/database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Signup controller - Fixed with better error handling
const signup = async (req, res) => {
  const {
    username,
    email,
    password,
    firstName,
    lastName,
    phone,
    address
  } = req.body;

  // Validation
  if (!username || !email || !password) {
    return res.status(400).json({ error: "Username, email, and password are required" });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters long" });
  }

  try {
    // Check if user already exists
    db.get(
      `SELECT id FROM users WHERE username = ? OR email = ?`,
      [username, email],
      async (err, existingUser) => {
        if (err) {
          console.error("Database error checking existing user:", err.message);
          return res.status(500).json({ error: "Database error" });
        }

        if (existingUser) {
          return res.status(400).json({ error: "Username or email already exists" });
        }

        try {
          // Hash the password
          const hashedPassword = await bcrypt.hash(password, 10);

          // Insert into DB with all fields
          db.run(
            `INSERT INTO users (username, email, password, first_name, last_name, contact_number, address) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              username,
              email,
              hashedPassword,
              firstName || null,
              lastName || null,
              phone || null,
              address || null
            ],
            function (err) {
              if (err) {
                console.error("Signup insertion error:", err.message);
                return res.status(500).json({ error: "Error creating user account" });
              }

              // Get the created user to return in response
              db.get(
                `SELECT id, username, email, first_name, last_name, contact_number, address, created_at 
                 FROM users WHERE id = ?`,
                [this.lastID],
                (err, user) => {
                  if (err) {
                    console.error("Error fetching created user:", err);
                    return res.status(500).json({ error: "Error creating user" });
                  }

                  res.status(201).json({
                    message: "User created successfully",
                    user: {
                      id: user.id,
                      username: user.username,
                      email: user.email,
                      firstName: user.first_name,
                      lastName: user.last_name,  // Change from user.last_last          
                      phone: user.contact_number,
                      address: user.address,
                      createdAt: user.created_at
                    }
                  });
                }
              );
            }
          );
        } catch (hashError) {
          console.error("Password hashing error:", hashError);
          res.status(500).json({ error: "Server error during registration" });
        }
      }
    );
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Login controller - Fixed with better error handling
const login = (req, res) => {
  const { usernameOrEmail, password } = req.body;

  if (!usernameOrEmail || !password) {
    return res.status(400).json({ error: "Username/email and password are required" });
  }

  db.get(
    `SELECT * FROM users WHERE username = ? OR email = ?`,
    [usernameOrEmail, usernameOrEmail],
    async (err, user) => {
      if (err) {
        console.error("Login database error:", err.message);
        return res.status(500).json({ error: "Database error" });
      }

      if (!user) {
        return res.status(400).json({ error: "Invalid credentials" });
      }

      try {
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return res.status(400).json({ error: "Invalid credentials" });
        }

        // Generate JWT with user data
        const token = jwt.sign(
          {
            id: user.id,
            username: user.username,
            email: user.email
          },
          process.env.JWT_SECRET || "secretkey",
          { expiresIn: "24h" }
        );

        res.json({
          message: "Login successful",
          token,
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            firstName: user.first_name,
            lastName: user.last_name,
            phone: user.contact_number,
            address: user.address,
            createdAt: user.created_at
          }
        });
      } catch (compareError) {
        console.error("Password comparison error:", compareError);
        res.status(500).json({ error: "Server error during login" });
      }
    }
  );
};

// Get user profile - Fixed
const getUser = (req, res) => {
  const userId = req.user.id;

  db.get(
    `SELECT id, username, email, first_name, last_name, contact_number, address, created_at 
     FROM users WHERE id = ?`,
    [userId],
    (err, user) => {
      if (err) {
        console.error("Get user error:", err.message);
        return res.status(500).json({ error: "Database error" });
      }
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          phone: user.contact_number,
          address: user.address,
          createdAt: user.created_at
        }
      });
    }
  );
};

// Update user profile - Fixed
const updateUser = (req, res) => {
  const userId = req.user.id;
  const { firstName, lastName, phone, address, email } = req.body;

  // Validation
  if (!firstName && !lastName && !phone && !address && !email) {
    return res.status(400).json({ error: "At least one field must be provided for update" });
  }

  // Build dynamic update query
  const updates = [];
  const values = [];

  if (firstName !== undefined) {
    updates.push('first_name = ?');
    values.push(firstName);
  }
  if (lastName !== undefined) {
    updates.push('last_name = ?');
    values.push(lastName);
  }
  if (phone !== undefined) {
    updates.push('contact_number = ?');
    values.push(phone);
  }
  if (address !== undefined) {
    updates.push('address = ?');
    values.push(address);
  }
  if (email !== undefined) {
    updates.push('email = ?');
    values.push(email);
  }

  // Add updated_at timestamp
  updates.push('updated_at = CURRENT_TIMESTAMP');
  values.push(userId);

  db.run(
    `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
    values,
    function (err) {
      if (err) {
        console.error("Update user error:", err.message);
        if (err.message.includes("UNIQUE constraint failed")) {
          return res.status(400).json({ error: "Email already exists" });
        }
        return res.status(500).json({ error: "Database error" });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "User not found" });
      }

      // Return updated user data
      db.get(
        `SELECT id, username, email, first_name, last_name, contact_number, address, created_at 
         FROM users WHERE id = ?`,
        [userId],
        (err, user) => {
          if (err) {
            console.error("Error fetching updated user:", err);
            return res.status(500).json({ error: "Error fetching updated user data" });
          }

          res.json({
            message: "Profile updated successfully",
            user: {
              id: user.id,
              username: user.username,
              email: user.email,
              firstName: user.first_name,
              lastName: user.last_name,
              phone: user.contact_number,
              address: user.address,
              createdAt: user.created_at
            }
          });
        }
      );
    }
  );
};

// Delete user account - Fixed
const deleteUser = (req, res) => {
  const userId = req.user.id;

  db.run(
    `DELETE FROM users WHERE id = ?`,
    [userId],
    function (err) {
      if (err) {
        console.error("Delete user error:", err.message);
        return res.status(500).json({ error: "Database error" });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({ message: "User account deleted successfully" });
    }
  );
};
// Get all users
const getAllUsers = (req, res) => {
  db.all(
    `SELECT id, username, email, first_name, last_name, contact_number, address, created_at 
     FROM users ORDER BY created_at DESC`,
    [],
    (err, users) => {
      if (err) {
        console.error("Get all users error:", err.message);
        return res.status(500).json({ error: "Database error" });
      }

      const formattedUsers = users.map(user => ({
        id: user.id,
        username: user.username,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        contact_number: user.contact_number,
        address: user.address,
        created_at: user.created_at
      }));

      res.json(formattedUsers);
    }
  );
};

module.exports = {
  signup,
  login,
  getUser,
  updateUser,
  deleteUser,
  getAllUsers
};