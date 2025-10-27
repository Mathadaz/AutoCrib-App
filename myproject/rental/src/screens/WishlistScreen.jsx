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
  Alert,
  Image,
} from "react-native";
import { useWishlist } from "../context/WishlistContext";

const { width, height } = Dimensions.get("window");

export default function WishlistScreen() {
  const { wishlistItems, removeFromWishlist, clearWishlist } = useWishlist();
  const [selectedCar, setSelectedCar] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [sortBy, setSortBy] = useState("recent");
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const modalAnim = useRef(new Animated.Value(0)).current;
  const emptyStateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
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

  useEffect(() => {
    if (wishlistItems.length === 0) {
      Animated.spring(emptyStateAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }).start();
    }
  }, [wishlistItems]);

  const handleRemoveFromWishlist = (carId) => {
    Alert.alert(
      "Remove from Wishlist",
      "Are you sure you want to remove this car from your wishlist?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => removeFromWishlist(carId),
        },
      ]
    );
  };

  const handleClearAllWishlist = () => {
    Alert.alert(
      "Clear Wishlist",
      "Are you sure you want to remove all items from your wishlist?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: () => clearWishlist(),
        },
      ]
    );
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

  const getSortedWishlistItems = () => {
    let sorted = [...wishlistItems];
    
    switch(sortBy) {
      case "recent":
        sorted.sort((a, b) => new Date(b.addedDate) - new Date(a.addedDate));
        break;
      case "price-low":
        sorted.sort((a, b) => {
          const priceA = a.price_per_day || parseInt(a.price?.replace(/[^0-9]/g, '')) || 0;
          const priceB = b.price_per_day || parseInt(b.price?.replace(/[^0-9]/g, '')) || 0;
          return priceA - priceB;
        });
        break;
      case "price-high":
        sorted.sort((a, b) => {
          const priceA = a.price_per_day || parseInt(a.price?.replace(/[^0-9]/g, '')) || 0;
          const priceB = b.price_per_day || parseInt(b.price?.replace(/[^0-9]/g, '')) || 0;
          return priceB - priceA;
        });
        break;
      case "rating":
        sorted.sort((a, b) => (b.rating || 4.5) - (a.rating || 4.5));
        break;
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        sorted.sort((a, b) => new Date(b.addedDate) - new Date(a.addedDate));
    }
    
    return sorted;
  };

  const getDisplayPrice = (car) => {
    if (car.price) return car.price;
    if (car.price_per_day) return `R${car.price_per_day}/day`;
    return "R50/day";
  };

  const getCarFeatures = (car) => {
    if (car.features && Array.isArray(car.features)) return car.features;
    return ["GPS Navigation", "Climate Control", "Bluetooth"];
  };

  const getCarType = (car) => {
    if (car.type) return car.type;
    if (car.brand === "Tesla") return "Electric";
    if (car.brand === "Porsche") return "Sports";
    if (car.brand === "Mercedes" || car.brand === "BMW" || car.brand === "Audi") return "Luxury";
    return "Premium";
  };

  // Render car image or placeholder
  const renderCarImage = (car) => {
    if (car.image_url) {
      return (
        <Image 
          source={{ uri: car.image_url }} 
          style={styles.carImage}
          resizeMode="cover"
          onError={(e) => {
            console.log('❌ Image failed to load:', car.image_url);
            // If image fails to load, it will show the placeholder below
          }}
        />
      );
    } else {
      return (
        <View style={[styles.carImagePlaceholder, { backgroundColor: car.color || "#E82127" }]}>
          <Text style={styles.carIcon}>{car.icon || "🚗"}</Text>
          <Text style={styles.placeholderText}>Car Image</Text>
        </View>
      );
    }
  };

  // Render modal car image
  const renderModalCarImage = (car) => {
    if (car.image_url) {
      return (
        <Image 
          source={{ uri: car.image_url }} 
          style={styles.modalCarImage}
          resizeMode="cover"
          onError={(e) => {
            console.log('❌ Modal image failed to load:', car.image_url);
          }}
        />
      );
    } else {
      return (
        <View style={[styles.modalImagePlaceholder, { backgroundColor: car.color || "#E82127" }]}>
          <Text style={styles.modalCarEmoji}>{car.icon || "🚗"}</Text>
          <Text style={styles.modalPlaceholderText}>{car.brand} {car.name}</Text>
        </View>
      );
    }
  };

  const renderWishlistItem = (item) => (
    <Animated.View
      key={item.id}
      style={[
        styles.wishlistCard,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.cardContent}
        activeOpacity={0.9}
        onPress={() => openCarDetails(item)}
      >
        <View style={styles.carImageContainer}>
          {renderCarImage(item)}
          <View style={styles.ratingBadge}>
          </View>
        </View>
        
        <View style={styles.carInfo}>
          <View style={styles.carHeader}>
            <View style={styles.carTitleContainer}>
              <Text style={styles.carName}>{item.name}</Text>
              <Text style={styles.carType}>{getCarType(item)} • {item.brand}</Text>
            </View>
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => handleRemoveFromWishlist(item.id)}
            >
              <Text style={styles.removeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.featuresContainer}>
            {getCarFeatures(item).slice(0, 2).map((feature, index) => (
              <View key={index} style={styles.featurePill}>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
            {getCarFeatures(item).length > 2 && (
              <View style={styles.featurePill}>
                <Text style={styles.featureText}>+{getCarFeatures(item).length - 2} more</Text>
              </View>
            )}
          </View>
          
          <View style={styles.priceRow}>
            <View style={styles.priceContainer}>
              <Text style={styles.price}>{getDisplayPrice(item)}</Text>
            </View>
            <TouchableOpacity
              style={styles.bookButton}
              onPress={() => openCarDetails(item)}
            >
              <Text style={styles.bookButtonText}>View Details</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  const sortedWishlistItems = getSortedWishlistItems();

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
            <Text style={styles.headerTitle}>My Wishlist</Text>
            <Text style={styles.headerSubtitle}>
              {wishlistItems.length} {wishlistItems.length === 1 ? 'car' : 'cars'} saved
            </Text>
          </View>
          {wishlistItems.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClearAllWishlist}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      {wishlistItems.length > 0 ? (
        <>
          {/* Sort Options */}
          <View style={styles.sortContainer}>
            <Text style={styles.sortLabel}>Sort by:</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.sortScroll}
            >
              <TouchableOpacity
                style={[styles.sortButton, sortBy === "recent" && styles.sortButtonActive]}
                onPress={() => setSortBy("recent")}
              >
                <Text style={[styles.sortText, sortBy === "recent" && styles.sortTextActive]}>
                  Most Recent
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.sortButton, sortBy === "price-low" && styles.sortButtonActive]}
                onPress={() => setSortBy("price-low")}
              >
                <Text style={[styles.sortText, sortBy === "price-low" && styles.sortTextActive]}>
                  Price: Low to High
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.sortButton, sortBy === "price-high" && styles.sortButtonActive]}
                onPress={() => setSortBy("price-high")}
              >
                <Text style={[styles.sortText, sortBy === "price-high" && styles.sortTextActive]}>
                  Price: High to Low
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.sortButton, sortBy === "rating" && styles.sortButtonActive]}
                onPress={() => setSortBy("rating")}
              >
                <Text style={[styles.sortText, sortBy === "rating" && styles.sortTextActive]}>
                  Highest Rated
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {sortedWishlistItems.map(renderWishlistItem)}
            <View style={styles.bottomSpacer} />
          </ScrollView>
        </>
      ) : (
        <Animated.View
          style={[
            styles.emptyStateContainer,
            {
              opacity: emptyStateAnim,
              transform: [
                {
                  scale: emptyStateAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.emptyStateEmoji}>💔</Text>
          <Text style={styles.emptyStateTitle}>Your wishlist is empty</Text>
          <Text style={styles.emptyStateSubtitle}>
            Start adding cars you love from the Cars screen to your wishlist!
          </Text>
          <TouchableOpacity style={styles.browseButton}>
            <Text style={styles.browseButtonText}>Browse Cars</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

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
                    style={styles.wishlistButtonModal}
                    onPress={() => handleRemoveFromWishlist(selectedCar.id)}
                  >
                    <Text style={styles.wishlistIconModal}>❤️</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.modalImageContainer}>
                  {renderModalCarImage(selectedCar)}
                  <View style={[styles.modalPriceBadge, { backgroundColor: selectedCar.color || "#E82127" }]}>
                    <Text style={styles.modalPriceBadgeText}>{getDisplayPrice(selectedCar)}</Text>
                  </View>
                </View>

                <View style={styles.modalCarInfo}>
                  <View style={styles.modalTitleRow}>
                    <View style={styles.modalTitleContainer}>
                      <Text style={styles.modalCarName}>{selectedCar.name}</Text>
                      <Text style={styles.modalCarType}>{getCarType(selectedCar)} • {selectedCar.brand}</Text>
                    </View>
                    <View style={styles.modalRatingContainer}>
                      <Text style={styles.modalRatingText}>⭐ {selectedCar.rating?.toFixed(1) || "4.5"}</Text>
                    </View>
                  </View>

                  <Text style={styles.modalDescription}>
                    {selectedCar.description || `${selectedCar.brand} ${selectedCar.name} - Premium rental vehicle`}
                  </Text>

                  <View style={styles.specsContainer}>
                    <View style={styles.specItem}>
                      <Text style={styles.specIcon}>💰</Text>
                      <Text style={styles.specLabel}>Price</Text>
                      <Text style={styles.specValue}>{getDisplayPrice(selectedCar)}</Text>
                    </View>
                    <View style={styles.specItem}>
                      <Text style={styles.specIcon}>🏷️</Text>
                      <Text style={styles.specLabel}>Type</Text>
                      <Text style={styles.specValue}>{getCarType(selectedCar)}</Text>
                    </View>
                    
                  </View>

                  <View style={styles.featuresSection}>
                    <Text style={styles.featuresSectionTitle}>Features</Text>
                    <View style={styles.modalFeaturesContainer}>
                      {getCarFeatures(selectedCar).map((feature, index) => (
                        <View key={index} style={styles.modalFeaturePill}>
                          <Text style={styles.modalFeatureText}>✓ {feature}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  <View style={styles.modalPriceSection}>
                    <View>
                      <Text style={styles.modalPriceLabel}>Daily Rate</Text>
                      <View style={styles.modalPriceRow}>
                        <Text style={styles.modalPrice}>{getDisplayPrice(selectedCar)}</Text>
                      </View>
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
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  clearButton: {
    backgroundColor: "#FF6B6B",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  clearButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  sortContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  sortLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  sortScroll: {
    flexDirection: "row",
  },
  sortButton: {
    backgroundColor: "#f5f5f5",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
  },
  sortButtonActive: {
    backgroundColor: "#007AFF",
  },
  sortText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
  },
  sortTextActive: {
    color: "#fff",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  wishlistCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardContent: {
    flexDirection: "row",
  },
  carImageContainer: {
    width: 120,
    height: 120,
    position: "relative",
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
    marginBottom: 8,
  },
  placeholderText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  ratingBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  carInfo: {
    flex: 1,
    padding: 16,
  },
  carHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  carTitleContainer: {
    flex: 1,
  },
  carName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  carType: {
    fontSize: 13,
    color: "#666",
  },
  removeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFE5E5",
    justifyContent: "center",
    alignItems: "center",
  },
  removeButtonText: {
    fontSize: 16,
    color: "#FF6B6B",
    fontWeight: "bold",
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
  priceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  price: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#007AFF",
  },
  priceLabel: {
    fontSize: 13,
    color: "#666",
    marginLeft: 4,
  },
  bookButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  bookButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "bold",
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyStateEmoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 12,
    textAlign: "center",
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 24,
  },
  browseButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    paddingHorizontal: 32,
    paddingVertical: 16,
  },
  browseButtonText: {
    color: "#fff",
    fontSize: 16,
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
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFE5E5",
    justifyContent: "center",
    alignItems: "center",
  },
  wishlistIconModal: {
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
    marginBottom: 12,
  },
  modalPlaceholderText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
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
  modalTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  modalTitleContainer: {
    flex: 1,
  },
  modalCarName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  modalCarType: {
    fontSize: 16,
    color: "#666",
  },
  modalRatingContainer: {
    backgroundColor: "#FFF3CD",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  modalRatingText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1a1a1a",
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
    fontSize: 24,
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
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    marginBottom: 8,
  },
  modalFeatureText: {
    fontSize: 14,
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
    marginTop: 8,
  },
  modalPriceLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  modalPriceRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  modalPrice: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#007AFF",
  },
  modalPriceDay: {
    fontSize: 16,
    color: "#666",
    marginLeft: 4,
  },
  modalBookButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    paddingHorizontal: 32,
    paddingVertical: 16,
  },
  modalBookButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});