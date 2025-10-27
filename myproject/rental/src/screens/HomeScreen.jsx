import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Animated,
  Dimensions,
  Modal,
  Image,
  FlatList,
} from "react-native";

const { width, height } = Dimensions.get("window");

export default function HomeScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedCar, setSelectedCar] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [filteredCars, setFilteredCars] = useState([]);
  const [currentGreeting, setCurrentGreeting] = useState("");
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const modalAnim = useRef(new Animated.Value(0)).current;
  const searchAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setCurrentGreeting("Good Morning");
    else if (hour < 18) setCurrentGreeting("Good Afternoon");
    else setCurrentGreeting("Good Evening");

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
  }, []);

  const categories = [
    { id: 1, name: "All" },
    { id: 2, name: "SUV" },
    { id: 3, name: "Sedan" },
    { id: 4, name: "Sports" },
    { id: 5, name: "Luxury" },
    { id: 6, name: "Electric" },
  ];

  const allCars = [
    // Electric Cars
    {
      id: 1,
      name: "Tesla Model 3",
      brand: "Tesla",
      type: "Electric",
      price: "R1,290",
      image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800",
      features: ["Auto Pilot", "350km Range", "Fast Charging"],
      seats: 5,
      transmission: "Automatic",
      fuel: "Electric",
      description: "Experience the future of driving with Tesla's most affordable electric sedan.",
    },
    {
      id: 2,
      name: "Tesla Model S",
      brand: "Tesla",
      type: "Electric",
      price: "R1,890",
      image: "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800",
      features: ["Ludicrous Mode", "Long Range", "Premium Interior"],
      seats: 5,
      transmission: "Automatic",
      fuel: "Electric",
      description: "Tesla's flagship luxury sedan with unmatched performance.",
    },
    {
      id: 3,
      name: "Porsche Taycan",
      brand: "Porsche",
      type: "Electric",
      price: "R2,490",
      image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=800",
      features: ["Sport Chrono", "800V Charging", "Launch Control"],
      seats: 4,
      transmission: "Automatic",
      fuel: "Electric",
      description: "Electric sports car with true Porsche DNA.",
    },
    
    // SUV Cars
    {
      id: 4,
      name: "BMW X5",
      brand: "BMW",
      type: "SUV",
      price: "R1,740",
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800",
      features: ["Leather Seats", "AWD", "Panoramic Roof"],
      seats: 7,
      transmission: "Automatic",
      fuel: "Diesel",
      description: "Luxury SUV with spacious interior and powerful performance.",
    },
    {
      id: 5,
      name: "Range Rover Sport",
      brand: "Land Rover",
      type: "SUV",
      price: "R2,190",
      image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800",
      features: ["Terrain Response", "Air Suspension", "Premium Audio"],
      seats: 5,
      transmission: "Automatic",
      fuel: "Diesel",
      description: "The ultimate luxury SUV with off-road capability.",
    },
    {
      id: 6,
      name: "Mercedes GLE",
      brand: "Mercedes",
      type: "SUV",
      price: "R1,990",
      image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800",
      features: ["MBUX System", "4MATIC AWD", "Premium Comfort"],
      seats: 5,
      transmission: "Automatic",
      fuel: "Hybrid",
      description: "Mercedes luxury SUV with cutting-edge technology.",
    },

    // Sports Cars
    {
      id: 7,
      name: "Porsche 911",
      brand: "Porsche",
      type: "Sports",
      price: "R3,625",
      image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800",
      features: ["Turbo", "Sport Mode", "Premium Sound"],
      seats: 2,
      transmission: "Manual",
      fuel: "Petrol",
      description: "Iconic sports car with breathtaking performance.",
    },
    {
      id: 8,
      name: "Chevrolet Corvette",
      brand: "Chevrolet",
      type: "Sports",
      price: "R2,890",
      image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800",
      features: ["V8 Engine", "Mid-Engine", "Track Mode"],
      seats: 2,
      transmission: "Automatic",
      fuel: "Petrol",
      description: "American supercar with mid-engine layout.",
    },
    {
      id: 9,
      name: "BMW M4",
      brand: "BMW",
      type: "Sports",
      price: "R2,490",
      image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800",
      features: ["M Performance", "Carbon Roof", "Track Package"],
      seats: 4,
      transmission: "Automatic",
      fuel: "Petrol",
      description: "Pure driving performance from BMW M division.",
    },

    // Luxury Cars
    {
      id: 10,
      name: "Mercedes S-Class",
      brand: "Mercedes",
      type: "Luxury",
      price: "R2,610",
      image: "https://images.unsplash.com/photo-1563720360172-67b8f3dce741?w=800",
      features: ["Massage Seats", "Premium Audio", "Ambient Lighting"],
      seats: 5,
      transmission: "Automatic",
      fuel: "Hybrid",
      description: "The pinnacle of luxury sedans with unmatched comfort.",
    },
    {
      id: 11,
      name: "BMW 7 Series",
      brand: "BMW",
      type: "Luxury",
      price: "R2,390",
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800",
      features: ["Executive Lounge", "Gesture Control", "Laser Lights"],
      seats: 5,
      transmission: "Automatic",
      fuel: "Hybrid",
      description: "BMW's flagship luxury sedan with innovative technology.",
    },
    {
      id: 12,
      name: "Audi A8",
      brand: "Audi",
      type: "Luxury",
      price: "R2,290",
      image: "https://images.unsplash.com/photo-1610768764270-790fbec18178?w=800",
      features: ["Matrix LED", "Quattro AWD", "Virtual Cockpit"],
      seats: 5,
      transmission: "Automatic",
      fuel: "Diesel",
      description: "Audi's luxury flagship with quattro all-wheel drive.",
    },

    // Sedan Cars
    {
      id: 13,
      name: "Toyota Camry",
      brand: "Toyota",
      type: "Sedan",
      price: "R942",
      image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800",
      features: ["Fuel Efficient", "Safety Tech", "Apple CarPlay"],
      seats: 5,
      transmission: "Automatic",
      fuel: "Petrol",
      description: "Reliable and comfortable sedan perfect for daily use.",
    },
    {
      id: 14,
      name: "Honda Accord",
      brand: "Honda",
      type: "Sedan",
      price: "R1,050",
      image: "https://images.unsplash.com/photo-1590362891991-f776e747a588?w=800",
      features: ["Honda Sensing", "Spacious Interior", "Turbo Engine"],
      seats: 5,
      transmission: "Automatic",
      fuel: "Petrol",
      description: "Midsize sedan with excellent reliability and features.",
    },
    {
      id: 15,
      name: "BMW 3 Series",
      brand: "BMW",
      type: "Sedan",
      price: "R1,490",
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800",
      features: ["Sport Package", "iDrive System", "Premium Sound"],
      seats: 5,
      transmission: "Automatic",
      fuel: "Petrol",
      description: "The ultimate driving machine in sedan form.",
    },
  ];

  useEffect(() => {
    let results = allCars;

    if (selectedCategory !== "All") {
      results = results.filter(car => car.type === selectedCategory);
    }

    if (searchQuery.trim() !== "") {
      results = results.filter(car => 
        car.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.features.some(feature => feature.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    setFilteredCars(results);

    Animated.sequence([
      Animated.timing(searchAnim, {
        toValue: 0.8,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(searchAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [searchQuery, selectedCategory]);

  const featuredCars = allCars.slice(0, 3);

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

  const handleCategoryPress = (categoryName) => {
    setSelectedCategory(categoryName);
    Animated.sequence([
      Animated.timing(searchAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(searchAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const getResultsTitle = () => {
    if (searchQuery !== "") {
      return `Search Results (${filteredCars.length})`;
    }
    if (selectedCategory !== "All") {
      return `${selectedCategory} Cars (${filteredCars.length})`;
    }
    return `All Cars (${filteredCars.length})`;
  };

  const renderCarCard = ({ item, isGrid = false }) => (
    <Animated.View style={{ transform: [{ scale: searchAnim }] }}>
      <TouchableOpacity
        style={isGrid ? styles.gridCarCard : styles.carCard}
        activeOpacity={0.9}
        onPress={() => openCarDetails(item)}
      >
        <View style={isGrid ? styles.gridCarImageContainer : styles.carImageContainer}>
          <Image 
            source={{ uri: item.image }} 
            style={styles.carImage}
            resizeMode="cover"
          />
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{item.type}</Text>
          </View>
        </View>
        <View style={styles.carInfo}>
          <Text style={styles.carBrand}>{item.brand}</Text>
          <Text style={styles.carName}>{item.name}</Text>
          {!isGrid && (
            <View style={styles.featuresContainer}>
              {item.features.slice(0, 2).map((feature, index) => (
                <View key={index} style={styles.featurePill}>
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>
          )}
          <View style={styles.priceRow}>
            <Text style={styles.price}>{item.price}/day</Text>
            {!isGrid && (
              <TouchableOpacity 
                style={styles.viewButton} 
                onPress={() => openCarDetails(item)}
              >
                <Text style={styles.viewButtonText}>View</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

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
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>{currentGreeting} 👋</Text>
            <Text style={styles.headerSubtitle}>Find your perfect ride</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.profileIcon}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search cars, brands, features..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery !== "" && (
            <TouchableOpacity 
              style={styles.clearButton}
              onPress={() => setSearchQuery("")}
            >
              <Text style={styles.clearButtonText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Browse Categories</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryButton,
                  selectedCategory === category.name && styles.categoryButtonActive,
                ]}
                onPress={() => handleCategoryPress(category.name)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category.name && styles.categoryTextActive,
                  ]}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Featured Cars */}
        {searchQuery === "" && selectedCategory === "All" && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Featured Cars</Text>
            </View>
            <FlatList
              horizontal
              data={featuredCars}
              renderItem={renderCarCard}
              keyExtractor={(item) => item.id.toString()}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carsContainer}
            />
          </View>
        )}

        {/* Results Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{getResultsTitle()}</Text>
          </View>
          
          {filteredCars.length > 0 ? (
            <View style={styles.gridContainer}>
              {filteredCars.map((car) => (
                <View key={car.id} style={styles.gridItemWrapper}>
                  {renderCarCard({ item: car, isGrid: true })}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.noResultsContainer}>
              <Text style={styles.noResultsEmoji}>🔍</Text>
              <Text style={styles.noResultsText}>No cars found</Text>
              <Text style={styles.noResultsSubtext}>
                Try adjusting your search or browse different categories
              </Text>
              <TouchableOpacity 
                style={styles.resetButton}
                onPress={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
              >
                <Text style={styles.resetButtonText}>Reset Filters</Text>
              </TouchableOpacity>
            </View>
          )}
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
                </View>

                <View style={styles.modalCarImageContainer}>
                  <Image 
                    source={{ uri: selectedCar.image }} 
                    style={styles.modalCarImage}
                    resizeMode="cover"
                  />
                </View>

                <View style={styles.modalCarInfo}>
                  <View style={styles.modalTitleRow}>
                    <View style={styles.modalTitleContainer}>
                      <Text style={styles.modalCarBrand}>{selectedCar.brand}</Text>
                      <Text style={styles.modalCarName}>{selectedCar.name}</Text>
                      <View style={styles.modalTypeBadge}>
                        <Text style={styles.modalTypeBadgeText}>{selectedCar.type}</Text>
                      </View>
                    </View>
                  </View>

                  <Text style={styles.modalDescription}>{selectedCar.description}</Text>

                  <View style={styles.specsContainer}>
                    <View style={styles.specItem}>
                      <Text style={styles.specIcon}>👥</Text>
                      <Text style={styles.specLabel}>Seats</Text>
                      <Text style={styles.specValue}>{selectedCar.seats}</Text>
                    </View>
                    <View style={styles.specItem}>
                      <Text style={styles.specIcon}>⚙️</Text>
                      <Text style={styles.specLabel}>Transmission</Text>
                      <Text style={styles.specValue}>{selectedCar.transmission}</Text>
                    </View>
                    <View style={styles.specItem}>
                      <Text style={styles.specIcon}>⛽</Text>
                      <Text style={styles.specLabel}>Fuel</Text>
                      <Text style={styles.specValue}>{selectedCar.fuel}</Text>
                    </View>
                  </View>

                  <View style={styles.featuresSection}>
                    <Text style={styles.featuresSectionTitle}>Features</Text>
                    <View style={styles.modalFeaturesContainer}>
                      {selectedCar.features.map((feature, index) => (
                        <View key={index} style={styles.modalFeaturePill}>
                          <Text style={styles.modalFeatureText}>✓ {feature}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  <View style={styles.modalPriceSection}>
                    <View>
                      <Text style={styles.modalPriceLabel}>Daily Rate</Text>
                      <Text style={styles.modalPrice}>{selectedCar.price}/day</Text>
                    </View>
                    <TouchableOpacity style={styles.modalBookButton}>
                      <Text style={styles.modalBookButtonText}>Book Now</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            )}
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
  header: {
    backgroundColor: "#fff",
    paddingTop: 60,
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
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
  },
  profileIcon: {
    fontSize: 20,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#1a1a1a",
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ccc",
    justifyContent: "center",
    alignItems: "center",
  },
  clearButtonText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "bold",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  categoriesScroll: {
    marginTop: 8,
  },
  categoryButton: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  categoryButtonActive: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  categoryTextActive: {
    color: "#fff",
  },
  carsContainer: {
    paddingRight: 20,
  },
  carCard: {
    width: width * 0.7,
    backgroundColor: "#fff",
    borderRadius: 16,
    marginRight: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  carImageContainer: {
    height: 150,
    position: "relative",
    backgroundColor: "#f5f5f5",
  },
  carImage: {
    width: "100%",
    height: "100%",
  },
  typeBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(0, 122, 255, 0.9)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  typeBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },
  carInfo: {
    padding: 16,
  },
  carBrand: {
    fontSize: 12,
    color: "#666",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  carName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginTop: 2,
    marginBottom: 8,
  },
  featuresContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 12,
  },
  featurePill: {
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 6,
    marginBottom: 6,
  },
  featureText: {
    fontSize: 11,
    color: "#666",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  price: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#007AFF",
  },
  viewButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  viewButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 8,
  },
  gridItemWrapper: {
    width: "48%",
    marginBottom: 16,
  },
  gridCarCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  gridCarImageContainer: {
    height: 120,
    position: "relative",
    backgroundColor: "#f5f5f5",
  },
  noResultsContainer: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  noResultsEmoji: {
    fontSize: 64,
    marginBottom: 16,
    opacity: 0.5,
  },
  noResultsText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 8,
    textAlign: "center",
  },
  noResultsSubtext: {
    fontSize: 14,
    color: "#666",
    marginBottom: 24,
    textAlign: "center",
    lineHeight: 20,
  },
  resetButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  resetButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  bottomSpacer: {
    height: 20,
  },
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
  },
  modalHeader: {
    padding: 20,
    alignItems: "flex-end",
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
    fontSize: 18,
    color: "#666",
    fontWeight: "bold",
  },
  modalCarImageContainer: {
    height: 250,
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 20,
    backgroundColor: "#f5f5f5",
  },
  modalCarImage: {
    width: "100%",
    height: "100%",
  },
  modalCarInfo: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  modalTitleRow: {
    marginBottom: 16,
  },
  modalTitleContainer: {
    flex: 1,
  },
  modalCarBrand: {
    fontSize: 14,
    color: "#666",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  modalCarName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginTop: 4,
    marginBottom: 8,
  },
  modalTypeBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E7F5FF",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  modalTypeBadgeText: {
    color: "#007AFF",
    fontSize: 12,
    fontWeight: "bold",
  },
  modalDescription: {
    fontSize: 15,
    color: "#666",
    lineHeight: 22,
    marginBottom: 24,
  },
  specsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  specItem: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginHorizontal: 4,
  },
  specIcon: {
    fontSize: 20,
    marginBottom: 8,
  },
  specLabel: {
    fontSize: 12,
    color: "#999",
    marginBottom: 4,
  },
  specValue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  featuresSection: {
    marginBottom: 24,
  },
  featuresSectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 12,
  },
  modalFeaturesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  modalFeaturePill: {
    backgroundColor: "#E7F5FF",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  modalFeatureText: {
    fontSize: 13,
    color: "#007AFF",
    fontWeight: "600",
  },
  modalPriceSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 16,
    padding: 20,
  },
  modalPriceLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  modalPrice: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#007AFF",
  },
  modalBookButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  modalBookButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});