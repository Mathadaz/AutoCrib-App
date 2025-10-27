import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const InsertCars = () => {
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    price_per_day: '',
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setMessage('Please select a valid image file');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setMessage('Image size must be less than 2MB');
        return;
      }
      
      setImage(file);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    const fileInput = document.getElementById('carImage');
    if (fileInput) fileInput.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!formData.name || !formData.brand || !formData.price_per_day) {
      setMessage('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      let imageBase64 = null;
      
      if (image) {
        imageBase64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.readAsDataURL(image);
        });
      }

      const carData = {
        name: formData.name,
        brand: formData.brand,
        price_per_day: formData.price_per_day,
        image: imageBase64
      };

      const response = await fetch('http://localhost:8000/api/cars', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(carData),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage('Car added successfully');
        
        setTimeout(() => {
          setFormData({ 
            name: '', 
            brand: '', 
            price_per_day: '',
          });
          setImage(null);
          setImagePreview(null);
          
          const fileInput = document.getElementById('carImage');
          if (fileInput) fileInput.value = '';
          
          navigate('/cars');
        }, 1500);
        
      } else {
        setMessage(`Error: ${result.error || 'Failed to add car'}`);
      }
    } catch (error) {
      setMessage(`Network error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
          
          .insert-cars-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%);
            padding: 40px 20px;
            font-family: 'Inter', sans-serif;
          }

          .form-wrapper {
            max-width: 900px;
            margin: 0 auto;
          }

          .page-header {
            text-align: center;
            margin-bottom: 3rem;
          }

          .page-title {
            color: #10b981;
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 0.5rem;
            letter-spacing: -0.5px;
          }

          .page-subtitle {
            color: rgba(255, 255, 255, 0.7);
            font-size: 1.1rem;
            font-weight: 400;
          }

          .car-form {
            background: rgba(255, 255, 255, 0.98);
            backdrop-filter: blur(10px);
            border-radius: 16px;
            padding: 3rem;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          }

          .form-section {
            margin-bottom: 2rem;
          }

          .section-title {
            font-weight: 600;
            color: #1f2937;
            margin-bottom: 1rem;
            font-size: 1rem;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .image-upload-area {
            border: 2px dashed #d1d5db;
            border-radius: 12px;
            overflow: hidden;
            transition: all 0.3s ease;
            background: #f9fafb;
          }

          .image-upload-area:hover {
            border-color: #10b981;
            background: #f0fdf4;
          }

          .upload-label {
            cursor: pointer;
            display: block;
          }

          .upload-placeholder {
            padding: 3rem 2rem;
            text-align: center;
            color: #6b7280;
          }

          .upload-icon {
            width: 60px;
            height: 60px;
            margin: 0 auto 1rem;
            background: #10b981;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.8rem;
            color: white;
          }

          .upload-text h4 {
            margin-bottom: 0.5rem;
            color: #1f2937;
            font-weight: 600;
            font-size: 1.1rem;
          }

          .upload-text p {
            color: #6b7280;
            font-size: 0.9rem;
            margin-bottom: 0.5rem;
          }

          .upload-text small {
            color: #9ca3af;
            font-size: 0.85rem;
          }

          .image-preview-container {
            position: relative;
          }

          .preview-image {
            width: 100%;
            max-height: 320px;
            object-fit: cover;
            display: block;
          }

          .image-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(16, 185, 129, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            opacity: 0;
            transition: opacity 0.3s ease;
          }

          .image-preview-container:hover .image-overlay {
            opacity: 1;
          }

          .overlay-text {
            font-weight: 600;
            font-size: 1.1rem;
          }

          .remove-image-btn {
            width: 100%;
            padding: 12px;
            background: #ef4444;
            color: white;
            border: none;
            cursor: pointer;
            font-size: 14px;
            font-weight: 600;
            transition: all 0.3s ease;
          }

          .remove-image-btn:hover {
            background: #dc2626;
          }

          .form-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 1.5rem;
            margin-bottom: 2rem;
          }

          .form-group {
            display: flex;
            flex-direction: column;
          }

          .form-label {
            font-weight: 600;
            color: #374151;
            margin-bottom: 0.5rem;
            font-size: 0.95rem;
          }

          .required {
            color: #ef4444;
            margin-left: 4px;
          }

          .form-input {
            padding: 12px 16px;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            font-size: 16px;
            transition: all 0.3s ease;
            background: white;
            font-family: 'Inter', sans-serif;
          }

          .form-input:focus {
            outline: none;
            border-color: #10b981;
            box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
          }

          .form-input:hover {
            border-color: #d1d5db;
          }

          .form-input::placeholder {
            color: #9ca3af;
          }

          .message-alert {
            padding: 1rem 1.25rem;
            border-radius: 8px;
            margin-bottom: 1.5rem;
            font-weight: 500;
            font-size: 0.95rem;
          }

          .message-alert.success {
            background: #d1fae5;
            color: #065f46;
            border-left: 4px solid #10b981;
          }

          .message-alert.error {
            background: #fee2e2;
            color: #991b1b;
            border-left: 4px solid #ef4444;
          }

          .form-actions {
            display: flex;
            gap: 1rem;
            justify-content: flex-end;
            margin-top: 2rem;
            padding-top: 2rem;
            border-top: 1px solid #e5e7eb;
          }

          .btn {
            padding: 12px 28px;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            border: none;
            font-family: 'Inter', sans-serif;
          }

          .btn-primary {
            background: #10b981;
            color: white;
            min-width: 180px;
          }

          .btn-primary:hover:not(:disabled) {
            background: #059669;
            transform: translateY(-1px);
            box-shadow: 0 10px 25px rgba(16, 185, 129, 0.3);
          }

          .btn-primary:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          .btn-secondary {
            background: transparent;
            color: #10b981;
            border: 2px solid #10b981;
          }

          .btn-secondary:hover {
            background: #10b981;
            color: white;
            transform: translateY(-1px);
          }

          .btn-content {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
          }

          .spinner {
            width: 18px;
            height: 18px;
            border: 2px solid rgba(255, 255, 255, 0.3);
            border-top: 2px solid white;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .info-panel {
            margin-top: 2rem;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 12px;
            padding: 1.5rem;
            border-left: 4px solid #10b981;
          }

          .info-title {
            color: #1f2937;
            font-size: 1rem;
            font-weight: 600;
            margin-bottom: 1rem;
          }

          .info-grid {
            display: grid;
            gap: 0.75rem;
          }

          .info-item {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            color: #4b5563;
            font-size: 0.9rem;
          }

          .info-label {
            font-weight: 600;
            min-width: 120px;
            color: #374151;
          }

          .info-value {
            color: #6b7280;
          }

          .status-indicator {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #d1d5db;
          }

          .status-indicator.active {
            background: #10b981;
            box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
          }

          @media (max-width: 768px) {
            .form-grid {
              grid-template-columns: 1fr;
            }
            
            .form-actions {
              flex-direction: column;
            }
            
            .btn {
              width: 100%;
            }
            
            .page-title {
              font-size: 2rem;
            }
            
            .car-form {
              padding: 2rem 1.5rem;
            }
          }
        `}
      </style>

      <div className="insert-cars-container">
        <div className="form-wrapper">
          <div className="page-header">
            <h1 className="page-title">Add New Car</h1>
            <p className="page-subtitle">Fill in the details to expand your car inventory</p>
          </div>

          <form onSubmit={handleSubmit} className="car-form">
            <div className="form-section">
              <label className="section-title">Car Image</label>
              <div className="image-upload-area">
                <label htmlFor="carImage" className="upload-label">
                  {imagePreview ? (
                    <div className="image-preview-container">
                      <img 
                        src={imagePreview} 
                        alt="Car preview" 
                        className="preview-image" 
                      />
                      <div className="image-overlay">
                        <span className="overlay-text">Change Image</span>
                      </div>
                    </div>
                  ) : (
                    <div className="upload-placeholder">
                      <div className="upload-icon">+</div>
                      <div className="upload-text">
                        <h4>Click to upload car image</h4>
                        <p>JPG, PNG or WebP • Max 2MB</p>
                        <small>Optional field</small>
                      </div>
                    </div>
                  )}
                  <input
                    type="file"
                    id="carImage"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />
                </label>
                {imagePreview && (
                  <button 
                    type="button" 
                    onClick={removeImage}
                    className="remove-image-btn"
                  >
                    Remove Image
                  </button>
                )}
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Car Name<span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Model 3, X5, Camry"
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="brand" className="form-label">
                  Brand<span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="brand"
                  name="brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                  placeholder="e.g., Tesla, BMW, Toyota"
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="price_per_day" className="form-label">
                  Price per Day (R)<span className="required">*</span>
                </label>
                <input
                  type="number"
                  id="price_per_day"
                  name="price_per_day"
                  value={formData.price_per_day}
                  onChange={handleInputChange}
                  placeholder="e.g., 500, 750, 1000"
                  required
                  min="1"
                  step="0.01"
                  className="form-input"
                />
              </div>
            </div>

            {message && (
              <div className={`message-alert ${message.includes('successfully') ? 'success' : 'error'}`}>
                {message}
              </div>
            )}

            <div className="form-actions">
              <button 
                type="button" 
                onClick={() => navigate('/cars')}
                className="btn btn-secondary"
              >
                View All Cars
              </button>
              
              <button 
                type="submit" 
                disabled={loading}
                className="btn btn-primary"
              >
                <span className="btn-content">
                  {loading ? (
                    <>
                      <div className="spinner"></div>
                      Adding Car...
                    </>
                  ) : (
                    'Add Car to Inventory'
                  )}
                </span>
              </button>
            </div>
          </form>

          <div className="info-panel">
            <h3 className="info-title">Form Status</h3>
            <div className="info-grid">
              <div className="info-item">
                <span className={`status-indicator ${formData.name ? 'active' : ''}`}></span>
                <span className="info-label">Car Name:</span>
                <span className="info-value">{formData.name || 'Not provided'}</span>
              </div>
              <div className="info-item">
                <span className={`status-indicator ${formData.brand ? 'active' : ''}`}></span>
                <span className="info-label">Brand:</span>
                <span className="info-value">{formData.brand || 'Not provided'}</span>
              </div>
              <div className="info-item">
                <span className={`status-indicator ${formData.price_per_day ? 'active' : ''}`}></span>
                <span className="info-label">Price:</span>
                <span className="info-value">{formData.price_per_day ? `R${formData.price_per_day}` : 'Not provided'}</span>
              </div>
              <div className="info-item">
                <span className={`status-indicator ${image ? 'active' : ''}`}></span>
                <span className="info-label">Image:</span>
                <span className="info-value">{image ? `${image.name} (${(image.size / 1024).toFixed(1)} KB)` : 'No image selected'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default InsertCars;