import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  Modal,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Image,
} from "react-native";
import { useWishlist } from "../context/WishlistContext";
import { useNavigation } from "@react-navigation/native";

const { width, height } = Dimensions.get("window");

const API_BASE_URL = 'http://192.168.0.94:8000';

export default function ServiceScreen() {
  const navigation = useNavigation();
  const [selectedCar, setSelectedCar] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [bookingModalVisible, setBookingModalVisible] = useState(false);

  // Updated form data to include pickup and return dates
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    pickupDate: "",
    returnDate: "",
    notes: "",
  });

  const [formErrors, setFormErrors] = useState({});
  const [totalAmount, setTotalAmount] = useState(0);
  const [rentalDays, setRentalDays] = useState(0);

  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const { wishlistItems, addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const modalAnim = useRef(new Animated.Value(0)).current;
  const cardAnims = useRef([]).current;
  const selectedCarRef = useRef(null);

  // Fallback cars data
  const getFallbackCars = () => {
    return [
      {
        id: 1,
        name: "Model S",
        brand: "Tesla",
        description: "Luxury electric sedan with autopilot",
        price_per_day: 1200,
        color: "#E82127",
        icon: "🚗",
        features: ["Autopilot", "Premium Sound", "Panoramic Roof", "GPS"]
      },
      {
        id: 2,
        name: "X5",
        brand: "BMW",
        description: "Premium SUV with advanced features",
        price_per_day: 800,
        color: "#1E3C72",
        icon: "🚙",
        features: ["4x4", "Leather Seats", "Heated Seats", "GPS"]
      },
      {
        id: 3,
        name: "Civic",
        brand: "Honda",
        description: "Reliable and fuel-efficient sedan",
        price_per_day: 400,
        color: "#FF9500",
        icon: "🚘",
        features: ["AC", "Bluetooth", "Fuel Efficient", "GPS"]
      },
      {
        id: 4,
        name: "Mustang",
        brand: "Ford",
        description: "American muscle car with powerful engine",
        price_per_day: 900,
        color: "#000000",
        icon: "🏎️",
        features: ["V8 Engine", "Sport Mode", "Premium Sound", "GPS"]
      }
    ].map(transformCarData);
  };

  // Date utility functions
  const parseDateInput = (dateString) => {
    if (!dateString) return null;

    // Handle YYYY-MM-DD format
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return new Date(dateString);
    }

    // Handle DD/MM/YYYY format
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
      const [day, month, year] = dateString.split('/');
      return new Date(year, month - 1, day);
    }

    // Handle MM/DD/YYYY format
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateString)) {
      return new Date(dateString);
    }

    return null;
  };

  // Calculate rental days and total amount when dates change
  useEffect(() => {
    if (formData.pickupDate && formData.returnDate && selectedCarRef.current) {
      calculateRentalTotal();
    } else {
      setRentalDays(0);
      setTotalAmount(0);
    }
  }, [formData.pickupDate, formData.returnDate, selectedCarRef.current]);

  const calculateRentalTotal = () => {
    if (!formData.pickupDate || !formData.returnDate || !selectedCarRef.current) {
      setRentalDays(0);
      setTotalAmount(0);
      return;
    }

    const pickup = parseDateInput(formData.pickupDate);
    const returnDate = parseDateInput(formData.returnDate);

    if (!pickup || !returnDate || returnDate <= pickup) {
      setRentalDays(0);
      setTotalAmount(0);
      return;
    }

    // Calculate difference in days
    const timeDiff = returnDate.getTime() - pickup.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysDiff > 0 && selectedCarRef.current) {
      const dailyRate = selectedCarRef.current.price_per_day;
      const total = daysDiff * dailyRate;
      setRentalDays(daysDiff);
      setTotalAmount(total);
    } else {
      setRentalDays(0);
      setTotalAmount(0);
    }
  };

  // Enhanced CarImage component with fallback
  const CarImage = ({ car, style, placeholderStyle }) => {
    const [imageError, setImageError] = useState(false);

    if (imageError || !car.image_url) {
      return (
        <View style={[style, styles.carImagePlaceholder, { backgroundColor: car.color }]}>
          <Text style={styles.carIcon}>{car.icon}</Text>
        </View>
      );
    }

    return (
      <Image
        source={{ uri: car.image_url }}
        style={style}
        resizeMode="cover"
        onError={() => {
          console.log('❌ Image failed to load, using fallback for:', car.name);
          setImageError(true);
        }}
        onLoad={() => {
          console.log('✅ Image loaded successfully for:', car.name);
        }}
      />
    );
  };

  // Add to wishlist function
  const handleAddToWishlist = (car) => {
    if (isInWishlist(car.id)) {
      Alert.alert(
        "Already in Wishlist",
        "This car is already in your wishlist!",
        [{ text: "OK" }]
      );
      return;
    }

    addToWishlist(car);
    Alert.alert(
      "Added to Wishlist",
      `${car.brand} ${car.name} has been added to your wishlist!`,
      [{ text: "OK" }]
    );
  };

  // Form validation
  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Full name is required";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Email is invalid";
    }

    if (!formData.phone.trim()) {
      errors.phone = "Phone number is required";
    } else if (!/^\+?[\d\s-]+$/.test(formData.phone)) {
      errors.phone = "Phone number is invalid";
    }

    if (!formData.pickupDate.trim()) {
      errors.pickupDate = "Pickup date is required";
    } else if (!parseDateInput(formData.pickupDate)) {
      errors.pickupDate = "Please enter a valid date (YYYY-MM-DD or DD/MM/YYYY)";
    }

    if (!formData.returnDate.trim()) {
      errors.returnDate = "Return date is required";
    } else {
      const returnDate = parseDateInput(formData.returnDate);
      if (!returnDate) {
        errors.returnDate = "Please enter a valid date (YYYY-MM-DD or DD/MM/YYYY)";
      } else if (formData.pickupDate) {
        const pickup = parseDateInput(formData.pickupDate);
        if (pickup && returnDate <= pickup) {
          errors.returnDate = "Return date must be after pickup date";
        }
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Check if form is valid for submit button
  const isFormValid = () => {
    return (
      formData.name.trim() &&
      formData.email.trim() &&
      /\S+@\S+\.\S+/.test(formData.email) &&
      formData.phone.trim() &&
      /^\+?[\d\s-]+$/.test(formData.phone) &&
      formData.pickupDate.trim() &&
      formData.returnDate.trim() &&
      parseDateInput(formData.pickupDate) &&
      parseDateInput(formData.returnDate) &&
      parseDateInput(formData.returnDate) > parseDateInput(formData.pickupDate)
    );
  };

  // Transform car data from API to app format with base64 support
  const transformCarData = (car) => {
    console.log('🖼️ Original car data:', car);

    let imageUrl = car.image_url;

    // Check if it's a base64 encoded image
    if (imageUrl && imageUrl.startsWith('data:')) {
      // It's already a base64 data URL, use it directly
      console.log('📸 Base64 image detected for:', car.name);
    } else if (imageUrl && !imageUrl.startsWith('http')) {
      // It's a relative path, construct full URL
      imageUrl = `${API_BASE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
    }

    return {
      id: car.id,
      name: car.name,
      brand: car.brand,
      description: car.description || `${car.brand} ${car.name} - Premium rental vehicle`,
      price_per_day: car.price_per_day || 50,
      price: car.price_per_day ? `R${car.price_per_day}/day` : "R50/day",
      color: car.color || ["#E82127", "#1E3C72", "#FF9500", "#000000", "#34C759"][car.id % 5],
      icon: car.icon || ["🚗", "🚙", "🚘", "🏎️", "🚕"][car.id % 5],
      features: car.features || ["GPS", "AC", "Bluetooth", "Premium Sound"],
      image_url: imageUrl,
      ...car
    };
  };

  // Fetch cars from backend
  const fetchCars = async () => {
    try {
      setError(null);
      console.log('🔍 Fetching cars from:', `${API_BASE_URL}/api/cars`);

      const response = await fetch(`${API_BASE_URL}/api/cars`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      console.log('📡 Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Raw cars data from API:', JSON.stringify(data, null, 2));

        if (Array.isArray(data) && data.length > 0) {
          const transformedCars = data.map(transformCarData);
          console.log('🔄 Transformed cars:', JSON.stringify(transformedCars, null, 2));
          setCars(transformedCars);
        } else {
          setCars(getFallbackCars());
        }
      } else {
        throw new Error(`Server returned ${response.status}`);
      }

    } catch (err) {
      console.error('❌ Error fetching cars:', err.message);
      setError(`Connection issue: ${err.message}. Using sample data.`);
      setCars(getFallbackCars());
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initialize card animations when cars data changes
  useEffect(() => {
    if (cars.length > 0) {
      while (cardAnims.length < cars.length) {
        cardAnims.push(new Animated.Value(0));
      }

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();

      const animations = cardAnims.slice(0, cars.length).map((anim, index) =>
        Animated.timing(anim, {
          toValue: 1,
          duration: 500,
          delay: index * 100,
          useNativeDriver: true,
        })
      );
      Animated.stagger(100, animations).start();
    }
  }, [cars]);

  // Initial data fetch
  useEffect(() => {
    fetchCars();
  }, []);

  // Pull to refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchCars();
  };

  const openCarDetails = (car) => {
    setSelectedCar(car);
    setModalVisible(true);
    Animated.spring(modalAnim, {
      toValue: 1,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const closeCarDetails = () => {
    Animated.timing(modalAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setSelectedCar(null);
    });
  };

  // Update openBookingModal to store the car and reset calculations
  const openBookingModal = () => {
    selectedCarRef.current = selectedCar; // Store the car
    setTotalAmount(0);
    setRentalDays(0);
    closeCarDetails();
    setTimeout(() => {
      setBookingModalVisible(true);
      Animated.spring(modalAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }).start();
    }, 300);
  };

  // Update handleBooking to use the ref and include rental details
  const handleBooking = async () => {
    console.log('🔄 Starting booking process...');

    if (!validateForm()) {
      Alert.alert('Error', 'Please fix the errors in the form');
      return;
    }

    // Use the ref instead of state
    const carToBook = selectedCarRef.current;

    if (!carToBook) {
      Alert.alert('Error', 'Car information not available');
      return;
    }

    if (rentalDays <= 0) {
      Alert.alert('Error', 'Please select valid pickup and return dates');
      return;
    }

    try {
      const bookingData = {
        car_id: carToBook.id,
        car_name: `${carToBook.brand} ${carToBook.name}`,
        car_image: carToBook.image_url,
        car_price: carToBook.price,
        car_price_per_day: carToBook.price_per_day,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        pickup_date: formData.pickupDate,
        return_date: formData.returnDate,
        rental_days: rentalDays,
        total_amount: totalAmount,
        notes: formData.notes || "",
        status: "confirmed",
        booking_date: new Date().toISOString(),
        booking_id: `BK${Date.now()}${Math.random().toString(36).substr(2, 9)}`
      };

      console.log('📦 Booking data prepared:', bookingData);

      // Try booking endpoints
      const bookingEndpoints = ['/bookings', '/api/bookings', '/api/bookings/'];
      let bookingSuccess = false;

      for (const endpoint of bookingEndpoints) {
        try {
          console.log(`🔄 Trying endpoint: ${API_BASE_URL}${endpoint}`);
          const bookingResponse = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookingData),
          });

          console.log('📡 Booking response status:', bookingResponse.status);

          if (bookingResponse.ok) {
            console.log('✅ Booking successful via endpoint:', endpoint);
            bookingSuccess = true;
            break;
          } else {
            console.log('❌ Booking failed with status:', bookingResponse.status);
          }
        } catch (err) {
          console.log('🚫 Booking endpoint error:', err.message);
        }
      }

      if (!bookingSuccess) {
        console.log('📝 Using booking simulation (no backend connection)');
      }

      // Show success alert first
      Alert.alert(
        'Success 🎉',
        `Booking confirmed!\nTotal: R${totalAmount} for ${rentalDays} days\nWe will contact you shortly.`,
        [
          {
            text: "OK",
            onPress: () => {
              console.log('🔄 Navigating to Booking tab...');
              // Navigate to Booking tab and pass the booking data
              navigation.navigate('Booking', {
                booking: bookingData,
                car: carToBook
              });
              closeBookingModal();
            }
          }
        ]
      );

    } catch (err) {
      console.error('❌ Error creating booking:', err);
      Alert.alert('Error', 'Failed to create booking. Please try again.');
    }
  };

  // Also update closeBookingModal to clear the ref and reset form
  const closeBookingModal = () => {
    Animated.timing(modalAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setBookingModalVisible(false);
      setFormData({
        name: "",
        email: "",
        phone: "",
        pickupDate: "",
        returnDate: "",
        notes: "",
      });
      setFormErrors({});
      setTotalAmount(0);
      setRentalDays(0);
      selectedCarRef.current = null; // Clear the ref
    });
  };

  // Loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading cars...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Premium Car Rental</Text>
          <Text style={styles.headerSubtitle}>
            Discover our exclusive collection
          </Text>
        </View>
        <View style={styles.headerStats}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{cars.length}</Text>
            <Text style={styles.statLabel}>Available</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{wishlistItems.length}</Text>
            <Text style={styles.statLabel}>Wishlist</Text>
          </View>
        </View>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#007AFF"]}
            tintColor="#007AFF"
          />
        }
      >
        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={fetchCars} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>Retry Connection</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Cars Grid - 2 columns */}
        <View style={styles.carsGrid}>
          {cars.map((car, index) => (
            <Animated.View
              key={car.id}
              style={[
                styles.carCardWrapper,
                {
                  opacity: cardAnims[index] || 1,
                  transform: [
                    {
                      translateY: (cardAnims[index] || new Animated.Value(1)).interpolate({
                        inputRange: [0, 1],
                        outputRange: [80, 0],
                      }),
                    },
                    {
                      scale: (cardAnims[index] || new Animated.Value(1)).interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.9, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <TouchableOpacity
                style={[styles.carCard, { borderLeftColor: car.color }]}
                activeOpacity={0.8}
                onPress={() => openCarDetails(car)}
              >
                {/* Wishlist Button */}
                <TouchableOpacity
                  style={[
                    styles.wishlistButton,
                    isInWishlist(car.id) && styles.wishlistButtonActive
                  ]}
                  onPress={(e) => {
                    e.stopPropagation();
                    isInWishlist(car.id) ? removeFromWishlist(car.id) : handleAddToWishlist(car);
                  }}
                >
                  <Text style={[
                    styles.wishlistIcon,
                    isInWishlist(car.id) && styles.wishlistIconActive
                  ]}>
                    {isInWishlist(car.id) ? '❤️' : '🤍'}
                  </Text>
                </TouchableOpacity>

                {/* Car Image */}
                <View style={styles.carImageContainer}>
                  <CarImage
                    car={car}
                    style={styles.carImage}
                  />

                  {/* Price Badge */}
                  <View style={[styles.priceBadge, { backgroundColor: car.color }]}>
                    <Text style={styles.priceBadgeText}>{car.price}</Text>
                  </View>
                </View>

                {/* Car Details */}
                <View style={styles.carDetails}>
                  <View style={styles.carHeader}>
                    <View style={styles.carInfo}>
                      <Text style={styles.carBrand}>{car.brand}</Text>
                      <Text style={styles.carName}>{car.name}</Text>
                    </View>
                  </View>

                  <View style={styles.featuresPreview}>
                    {car.features.slice(0, 2).map((feature, featureIndex) => (
                      <Text key={featureIndex} style={styles.featurePreviewText}>• {feature}</Text>
                    ))}
                  </View>
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Car Details Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={closeCarDetails}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={closeCarDetails}
          />
          <Animated.View
            style={[
              styles.modalContent,
              {
                opacity: modalAnim,
                transform: [
                  {
                    translateY: modalAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [height, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            {selectedCar && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeader}>
                  <TouchableOpacity onPress={closeCarDetails} style={styles.closeButton}>
                    <Text style={styles.closeButtonText}>✕</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.wishlistButtonModal,
                      isInWishlist(selectedCar.id) && styles.wishlistButtonModalActive
                    ]}
                    onPress={() => isInWishlist(selectedCar.id) ? removeFromWishlist(selectedCar.id) : handleAddToWishlist(selectedCar)}
                  >
                    <Text style={[
                      styles.wishlistIconModal,
                      isInWishlist(selectedCar.id) && styles.wishlistIconModalActive
                    ]}>
                      {isInWishlist(selectedCar.id) ? '❤️' : '🤍'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.modalImageContainer}>
                  <CarImage
                    car={selectedCar}
                    style={styles.modalCarImage}
                  />

                  <View style={[styles.modalPriceBadge, { backgroundColor: selectedCar.color }]}>
                    <Text style={styles.modalPriceBadgeText}>{selectedCar.price}</Text>
                  </View>
                </View>

                <View style={styles.modalCarInfo}>
                  <View style={styles.modalCarHeader}>
                    <View>
                      <Text style={styles.modalCarBrand}>{selectedCar.brand}</Text>
                      <Text style={styles.modalCarName}>{selectedCar.name}</Text>
                    </View>
                  </View>

                  <Text style={styles.modalCarDescription}>
                    {selectedCar.description}
                  </Text>

                  <Text style={styles.featuresTitle}>Features</Text>
                  <View style={styles.featuresContainer}>
                    {selectedCar.features.map((feature, index) => (
                      <View key={index} style={styles.featureTag}>
                        <Text style={styles.featureText}>✓ {feature}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.bookingActions}>
                    <TouchableOpacity
                      style={[styles.bookNowButtonLarge, { backgroundColor: selectedCar.color }]}
                      onPress={openBookingModal}
                    >
                      <Text style={styles.bookNowTextLarge}>Book This Car</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            )}
          </Animated.View>
        </View>
      </Modal>

      {/* Booking Form Modal */}
      <Modal
        visible={bookingModalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={closeBookingModal}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={closeBookingModal}
          />
          <Animated.View
            style={[
              styles.modalContent,
              {
                opacity: modalAnim,
                transform: [
                  {
                    translateY: modalAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [height, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={closeBookingModal} style={styles.closeButton}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.bookingFormContainer}>
                <Text style={styles.bookingTitle}>Book Your Car</Text>
                {selectedCar && (
                  <View style={styles.selectedCarCard}>
                    <View style={[styles.selectedCarIcon, { backgroundColor: selectedCar.color }]}>
                      <Text style={styles.selectedCarEmoji}>{selectedCar.icon}</Text>
                    </View>
                    <View style={styles.selectedCarInfo}>
                      <Text style={styles.selectedCarName}>{selectedCar.brand} {selectedCar.name}</Text>
                      <Text style={styles.selectedCarPrice}>{selectedCar.price}</Text>
                    </View>
                  </View>
                )}

                {/* Rental Summary */}
                {(rentalDays > 0 && totalAmount > 0) && (
                  <View style={styles.rentalSummary}>
                    <Text style={styles.rentalSummaryTitle}>Rental Summary</Text>
                    <View style={styles.rentalSummaryRow}>
                      <Text style={styles.rentalSummaryLabel}>Rental Period:</Text>
                      <Text style={styles.rentalSummaryValue}>{rentalDays} day{rentalDays > 1 ? 's' : ''}</Text>
                    </View>
                    <View style={styles.rentalSummaryRow}>
                      <Text style={styles.rentalSummaryLabel}>Daily Rate:</Text>
                      <Text style={styles.rentalSummaryValue}>R{selectedCar?.price_per_day}/day</Text>
                    </View>
                    <View style={[styles.rentalSummaryRow, styles.rentalTotalRow]}>
                      <Text style={styles.rentalTotalLabel}>Total Amount:</Text>
                      <Text style={styles.rentalTotalValue}>R{totalAmount}</Text>
                    </View>
                  </View>
                )}

                {/* Show error if dates are invalid */}
                {rentalDays <= 0 && (formData.pickupDate || formData.returnDate) && (
                  <View style={styles.dateErrorContainer}>
                    <Text style={styles.dateErrorText}>
                      Please check your dates. Return date must be after pickup date.
                    </Text>
                  </View>
                )}

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Full Name *</Text>
                  <TextInput
                    style={[
                      styles.formInput,
                      formErrors.name && styles.formInputError
                    ]}
                    placeholder="Enter your full name"
                    placeholderTextColor="#999"
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                  />
                  {formErrors.name && (
                    <Text style={styles.errorText}>{formErrors.name}</Text>
                  )}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Email Address *</Text>
                  <TextInput
                    style={[
                      styles.formInput,
                      formErrors.email && styles.formInputError
                    ]}
                    placeholder="your@email.com"
                    placeholderTextColor="#999"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={formData.email}
                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                  />
                  {formErrors.email && (
                    <Text style={styles.errorText}>{formErrors.email}</Text>
                  )}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Phone Number *</Text>
                  <TextInput
                    style={[
                      styles.formInput,
                      formErrors.phone && styles.formInputError
                    ]}
                    placeholder="+27 XX XXX XXXX"
                    placeholderTextColor="#999"
                    keyboardType="phone-pad"
                    value={formData.phone}
                    onChangeText={(text) => setFormData({ ...formData, phone: text })}
                  />
                  {formErrors.phone && (
                    <Text style={styles.errorText}>{formErrors.phone}</Text>
                  )}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Pickup Date *</Text>
                  <TextInput
                    style={[
                      styles.formInput,
                      formErrors.pickupDate && styles.formInputError
                    ]}
                    placeholder="YYYY-MM-DD or DD/MM/YYYY"
                    placeholderTextColor="#afadadff"
                    value={formData.pickupDate}
                    onChangeText={(text) => {
                      setFormData({ ...formData, pickupDate: text });
                      // Recalculate after a short delay
                      setTimeout(calculateRentalTotal, 100);
                    }}
                  />
                  <Text style={styles.dateHintText}>Format: YYYY-MM-DD (e.g., 2024-12-25) or DD/MM/YYYY</Text>
                  {formErrors.pickupDate && (
                    <Text style={styles.errorText}>{formErrors.pickupDate}</Text>
                  )}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Return Date *</Text>
                  <TextInput
                    style={[
                      styles.formInput,
                      formErrors.returnDate && styles.formInputError
                    ]}
                    placeholder="YYYY-MM-DD or DD/MM/YYYY"
                    placeholderTextColor="#afadadff"
                    value={formData.returnDate}
                    onChangeText={(text) => {
                      setFormData({ ...formData, returnDate: text });
                      // Recalculate after a short delay
                      setTimeout(calculateRentalTotal, 100);
                    }}
                  />
                  <Text style={styles.dateHintText}>Format: YYYY-MM-DD (e.g., 2024-12-28) or DD/MM/YYYY</Text>
                  {formErrors.returnDate && (
                    <Text style={styles.errorText}>{formErrors.returnDate}</Text>
                  )}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Additional Notes (Optional)</Text>
                  <TextInput
                    style={[styles.formInput, styles.textArea]}
                    placeholder="Any special requirements or notes..."
                    placeholderTextColor="#999"
                    multiline
                    numberOfLines={3}
                    value={formData.notes}
                    onChangeText={(text) => setFormData({ ...formData, notes: text })}
                  />
                </View>

                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    (rentalDays <= 0 || !isFormValid()) && styles.submitButtonDisabled
                  ]}
                  onPress={handleBooking}
                  disabled={rentalDays <= 0 || !isFormValid()}
                >
                  <Text style={styles.submitButtonText}>
                    {rentalDays > 0 ? `Confirm Booking - R${totalAmount}` : 'Confirm Booking'}
                  </Text>
                  {rentalDays > 0 && (
                    <Text style={styles.submitButtonSubtext}>
                      {rentalDays} day{rentalDays > 1 ? 's' : ''} rental
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    margin: 20,
    padding: 16,
    backgroundColor: "#FFE6E6",
    borderRadius: 12,
    alignItems: "center",
  },
  errorText: {
    color: "#D32F2F",
    fontSize: 14,
    marginBottom: 12,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#D32F2F",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#FFF",
    fontWeight: "bold",
  },
  header: {
    backgroundColor: "#fff",
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  headerContent: {
    marginBottom: 15,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  headerStats: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#007AFF",
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  // 2-column grid styles
  carsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },
  carCardWrapper: {
    width: '48%',
    marginBottom: 15,
  },
  carCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderLeftWidth: 4,
  },
  // Wishlist Button
  wishlistButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  wishlistButtonActive: {
    backgroundColor: 'rgba(255, 107, 107, 0.9)',
  },
  wishlistIcon: {
    fontSize: 16,
  },
  wishlistIconActive: {
    fontSize: 16,
  },
  // Car Image
  carImageContainer: {
    position: "relative",
    height: 120,
  },
  carImage: {
    width: "100%",
    height: "100%",
  },
  carImagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  carIcon: {
    fontSize: 32,
  },
  priceBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  priceBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  // Car Details
  carDetails: {
    padding: 12,
  },
  carHeader: {
    marginBottom: 8,
  },
  carInfo: {
    flex: 1,
  },
  carBrand: {
    fontSize: 11,
    color: "#666",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  carName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginTop: 2,
  },
  featuresPreview: {
    marginTop: 4,
  },
  featurePreviewText: {
    fontSize: 11,
    color: "#666",
    lineHeight: 14,
  },
  bottomSpacer: {
    height: 20,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: height * 0.9,
    paddingBottom: 40,
  },
  modalHeader: {
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 20,
    color: "#666",
  },
  wishlistButtonModal: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  wishlistButtonModalActive: {
    backgroundColor: "#FF6B6B",
  },
  wishlistIconModal: {
    fontSize: 20,
  },
  wishlistIconModalActive: {
    fontSize: 20,
  },
  modalImageContainer: {
    position: "relative",
    height: 250,
  },
  modalCarImage: {
    width: "100%",
    height: "100%",
  },
  modalImagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCarEmoji: {
    fontSize: 64,
  },
  modalPriceBadge: {
    position: "absolute",
    top: 16,
    right: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  modalPriceBadgeText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  modalCarInfo: {
    paddingHorizontal: 20,
  },
  modalCarHeader: {
    marginBottom: 12,
  },
  modalCarBrand: {
    fontSize: 14,
    color: "#666",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  modalCarName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginTop: 4,
  },
  modalCarDescription: {
    fontSize: 15,
    color: "#666",
    lineHeight: 22,
    marginBottom: 24,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 16,
  },
  featuresContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 24,
  },
  featureTag: {
    backgroundColor: "#f0f7ff",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "500",
  },
  bookingActions: {
    marginBottom: 20,
  },
  bookNowButtonLarge: {
    borderRadius: 12,
    padding: 18,
    alignItems: "center",
  },
  bookNowTextLarge: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  bookingFormContainer: {
    paddingHorizontal: 20,
  },
  bookingTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 20,
    textAlign: "center",
  },
  selectedCarCard: {
    backgroundColor: "#f0f7ff",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  selectedCarIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  selectedCarEmoji: {
    fontSize: 24,
  },
  selectedCarInfo: {
    flex: 1,
  },
  selectedCarName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  selectedCarPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: "#007AFF",
  },
  // Rental Summary Styles
  rentalSummary: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#007AFF",
  },
  rentalSummaryTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 12,
  },
  rentalSummaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  rentalSummaryLabel: {
    fontSize: 14,
    color: "#666",
  },
  rentalSummaryValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1a1a1a",
  },
  rentalTotalRow: {
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    paddingTop: 8,
    marginTop: 4,
  },
  rentalTotalLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  rentalTotalValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#007AFF",
  },
  dateErrorContainer: {
    backgroundColor: "#FFE6E6",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#D32F2F",
  },
  dateErrorText: {
    color: "#D32F2F",
    fontSize: 12,
    textAlign: "center",
  },
  dateHintText: {
    fontSize: 11,
    color: "#666",
    marginTop: 4,
    fontStyle: "italic",
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    color: "#1a1a1a",
  },
  formInputError: {
    borderColor: "#D32F2F",
    backgroundColor: "#FFEBEE",
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    padding: 18,
    alignItems: "center",
    marginTop: 10,
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  submitButtonSubtext: {
    color: "#fff",
    fontSize: 12,
    opacity: 0.8,
    marginTop: 4,
  },
});