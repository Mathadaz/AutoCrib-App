// pages/UsersList.js
import React, { useState, useEffect } from "react";
import "./pages.css";

const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");
      
      const response = await fetch("http://localhost:8000/api/users", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      
      if (response.status === 401) {
        setError("Unauthorized - Please login again");
        setUsers([]);
        return;
      }
      
      const data = await response.json();
      
      if (response.ok) {
        // Ensure data is an array
        setUsers(Array.isArray(data) ? data : []);
      } else {
        setError(data.error || "Failed to fetch users");
        setUsers([]);
      }
    } catch (err) {
      setError("Failed to connect to server");
      console.error("Error fetching users:", err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const deleteUser = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`http://localhost:8000/api/users/${userId}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          setUsers(users.filter(user => user.id !== userId));
          alert("User deleted successfully");
        } else {
          const data = await response.json();
          alert(data.error || "Failed to delete user");
        }
      } catch (err) {
        alert("Failed to delete user");
        console.error("Error deleting user:", err);
      }
    }
  };

  const refreshUsers = () => {
    fetchUsers();
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">
          <div className="loading-spinner"></div>
          Loading users...
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Users Management</h1>
        <p>View and manage all registered users</p>
        <button onClick={refreshUsers} className="btn primary refresh-btn">
          Refresh
        </button>
      </div>

      {error && (
        <div className="error-message">
          <span>{error}</span>
          <button onClick={fetchUsers} className="retry-btn">Retry</button>
        </div>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Email</th>
              <th>Full Name</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Member Since</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="8" className="no-data">
                  {error ? "Error loading users" : "No users found"}
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  <td className="user-id">#{user.id}</td>
                  <td>
                    <div className="user-info">
                      <div className="avatar">
                        {user.first_name?.charAt(0) || user.username?.charAt(0) || 'U'}
                        {user.last_name?.charAt(0) || ''}
                      </div>
                      <div className="user-details">
                        <span className="username">@{user.username}</span>
                      </div>
                    </div>
                  </td>
                  <td className="email-cell">{user.email}</td>
                  <td>
                    {user.first_name || user.last_name ? (
                      <>
                        {user.first_name} {user.last_name}
                      </>
                    ) : (
                      <span className="not-provided">Not provided</span>
                    )}
                  </td>
                  <td>
                    {user.contact_number ? (
                      <span className="phone-number">{user.contact_number}</span>
                    ) : (
                      <span className="not-provided">N/A</span>
                    )}
                  </td>
                  <td>
                    {user.address ? (
                      <span className="address" title={user.address}>
                        {user.address.length > 30 
                          ? `${user.address.substring(0, 30)}...` 
                          : user.address
                        }
                      </span>
                    ) : (
                      <span className="not-provided">N/A</span>
                    )}
                  </td>
                  <td className="date-cell">
                    {user.created_at 
                      ? new Date(user.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })
                      : "N/A"
                    }
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn danger small"
                        onClick={() => deleteUser(user.id)}
                        title="Delete User"
                        disabled={user.id === 1}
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
          <span className="stat-number">{users.length}</span>
          <span className="stat-label">Total Users</span>
        </div>
        <div className="stat">
          <span className="stat-number">
            {users.filter(user => user.contact_number && user.contact_number.trim() !== '').length}
          </span>
          <span className="stat-label">With Phone</span>
        </div>
        <div className="stat">
          <span className="stat-number">
            {users.filter(user => user.address && user.address.trim() !== '').length}
          </span>
          <span className="stat-label">With Address</span>
        </div>
        <div className="stat">
          <span className="stat-number">
            {users.filter(user => user.first_name && user.last_name).length}
          </span>
          <span className="stat-label">Complete Profile</span>
        </div>
      </div>

      <div className="page-footer">
        <p>
          <strong>Note:</strong> User deletion is permanent and cannot be undone. 
          Please ensure you have proper backups before deleting users.
        </p>
      </div>
    </div>
  );
};

export default UsersList;