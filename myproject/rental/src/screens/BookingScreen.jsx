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
    StatusBar,
    ActivityIndicator,
    Alert,
    RefreshControl,
} from "react-native";

const { width, height } = Dimensions.get("window");
const API_BASE_URL = 'http://192.168.0.94:8000';

export default function BookingScreen({ route, navigation }) {
    const [selectedFilter, setSelectedFilter] = useState("upcoming");
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;
    const modalAnim = useRef(new Animated.Value(0)).current;

    // Check for new booking from navigation
    const newBooking = route.params?.booking;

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

        fetchBookings();
    }, []);

    // Add new booking to list if coming from booking flow
    useEffect(() => {
        if (newBooking) {
            setBookings(prev => [newBooking, ...prev]);
        }
    }, [newBooking]);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            // In a real app, you'd fetch by user email
            const response = await fetch(`${API_BASE_URL}/api/bookings`);

            if (response.ok) {
                const data = await response.json();
                setBookings(data.bookings || []);
            } else {
                throw new Error('Failed to fetch bookings');
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
            Alert.alert('Error', 'Failed to load bookings');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchBookings();
    };

    const filters = [
        { id: "upcoming", name: "Upcoming", count: bookings.filter(b => b.status === 'confirmed').length },
        { id: "active", name: "Active", count: bookings.filter(b => b.status === 'active').length },
        { id: "completed", name: "Completed", count: bookings.filter(b => b.status === 'completed').length },
        { id: "cancelled", name: "Cancelled", count: bookings.filter(b => b.status === 'cancelled').length },
    ];

    const filteredBookings = bookings.filter(booking => {
        switch (selectedFilter) {
            case "upcoming": return booking.status === "confirmed";
            case "active": return booking.status === "active";
            case "completed": return booking.status === "completed";
            case "cancelled": return booking.status === "cancelled";
            default: return true;
        }
    });

    const getStatusColor = (status) => {
        switch (status) {
            case "confirmed": return "#007AFF";
            case "active": return "#34C759";
            case "completed": return "#8E8E93";
            case "cancelled": return "#FF3B30";
            default: return "#8E8E93";
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case "confirmed": return "Confirmed";
            case "active": return "Active";
            case "completed": return "Completed";
            case "cancelled": return "Cancelled";
            default: return status;
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Not specified';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const openBookingDetails = (booking) => {
        setSelectedBooking(booking);
        setModalVisible(true);
        Animated.spring(modalAnim, {
            toValue: 1,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
        }).start();
    };

    const closeBookingDetails = () => {
        Animated.timing(modalAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
        }).start(() => {
            setModalVisible(false);
            setSelectedBooking(null);
        });
    };

    // ✅ Fixed - Added key prop to the booking card
    const renderBookingCard = (booking) => (
        <TouchableOpacity
            key={booking.booking_id || booking.id || `booking-${Date.now()}-${Math.random()}`}
            style={styles.bookingCard}
            onPress={() => openBookingDetails(booking)}
        >
            <View style={styles.bookingHeader}>
                <View style={styles.carInfo}>
                    <Text style={styles.carName}>{booking.car_name || `${booking.brand} ${booking.name}`}</Text>
                    <Text style={styles.bookingDate}>
                        {booking.pickup_date && booking.return_date 
                            ? `${formatDate(booking.pickup_date)} - ${formatDate(booking.return_date)}`
                            : `Booking for ${formatDate(booking.date)}`
                        }
                    </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(booking.status) }]}>
                    <Text style={styles.statusText}>{getStatusText(booking.status)}</Text>
                </View>
            </View>

            <View style={styles.bookingDetails}>
                <Text style={styles.detailText}>Booking ID: #{booking.booking_id || booking.id}</Text>
                <Text style={styles.detailText}>
                    {booking.total_amount 
                        ? `Total: R${booking.total_amount}`
                        : booking.car_price || (booking.price_per_day ? `R${booking.price_per_day}/day` : 'N/A')
                    }
                </Text>
            </View>
            
            {/* Show rental days if available */}
            {booking.rental_days && (
                <View style={styles.rentalInfo}>
                    <Text style={styles.rentalDaysText}>{booking.rental_days} day{booking.rental_days > 1 ? 's' : ''} rental</Text>
                </View>
            )}
        </TouchableOpacity>
    );

    const renderEmptyState = () => (
        <View style={styles.emptyState}>
            <Text style={styles.emptyStateEmoji}>📋</Text>
            <Text style={styles.emptyStateTitle}>No bookings yet</Text>
            <Text style={styles.emptyStateSubtitle}>
                You haven't made any bookings yet. Start exploring our car collection and book your first ride!
            </Text>
            <TouchableOpacity
                style={styles.browseButton}
                onPress={() => navigation.navigate('Home')}
            >
                <Text style={styles.browseButtonText}>Browse Cars</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />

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
                        <Text style={styles.headerTitle}>My Bookings</Text>
                        <Text style={styles.headerSubtitle}>Manage your rentals and reservations</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.newBookingButton}
                        onPress={() => navigation.navigate('Home')}
                    >
                        <Text style={styles.newBookingButtonText}>+ New</Text>
                    </TouchableOpacity>
                </View>

                {/* Filter Tabs */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.filterScroll}
                    contentContainerStyle={styles.filterScrollContent}
                >
                    {filters.map((filter) => (
                        <TouchableOpacity
                            key={filter.id}
                            style={[
                                styles.filterButton,
                                selectedFilter === filter.id && styles.filterButtonActive,
                            ]}
                            onPress={() => setSelectedFilter(filter.id)}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    selectedFilter === filter.id && styles.filterTextActive,
                                ]}
                            >
                                {filter.name}
                            </Text>
                            <View style={[
                                styles.filterCount,
                                selectedFilter === filter.id && styles.filterCountActive,
                            ]}>
                                <Text style={styles.filterCountText}>{filter.count}</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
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
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#007AFF" />
                        <Text style={styles.loadingText}>Loading bookings...</Text>
                    </View>
                ) : filteredBookings.length > 0 ? (
                    filteredBookings.map(renderBookingCard)
                ) : (
                    renderEmptyState()
                )}

                <View style={styles.bottomSpacer} />
            </ScrollView>

            {/* Booking Details Modal */}
            <Modal
                visible={modalVisible}
                transparent={true}
                animationType="none"
                onRequestClose={closeBookingDetails}
            >
                <View style={styles.modalOverlay}>
                    <TouchableOpacity
                        style={styles.modalBackdrop}
                        activeOpacity={1}
                        onPress={closeBookingDetails}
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
                        {selectedBooking && (
                            <ScrollView showsVerticalScrollIndicator={false}>
                                <View style={styles.modalHeader}>
                                    <Text style={styles.modalTitle}>Booking Details</Text>
                                    <TouchableOpacity onPress={closeBookingDetails} style={styles.closeButton}>
                                        <Text style={styles.closeButtonText}>✕</Text>
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.modalBody}>
                                    <View style={styles.carSection}>
                                        <Text style={styles.sectionTitle}>Car Information</Text>
                                        <Text style={styles.carNameLarge}>{selectedBooking.car_name || `${selectedBooking.brand} ${selectedBooking.name}`}</Text>
                                        <Text style={styles.carPrice}>
                                            {selectedBooking.total_amount 
                                                ? `Total: R${selectedBooking.total_amount}`
                                                : selectedBooking.price_per_day 
                                                    ? `R${selectedBooking.price_per_day}/day`
                                                    : 'Price not available'
                                            }
                                        </Text>
                                    </View>

                                    <View style={styles.bookingSection}>
                                        <Text style={styles.sectionTitle}>Booking Details</Text>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Booking ID:</Text>
                                            <Text style={styles.detailValue}>#{selectedBooking.booking_id || selectedBooking.id}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Status:</Text>
                                            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedBooking.status) }]}>
                                                <Text style={styles.statusText}>{getStatusText(selectedBooking.status)}</Text>
                                            </View>
                                        </View>
                                        
                                        {/* Updated date display for pickup/return dates */}
                                        {selectedBooking.pickup_date && selectedBooking.return_date ? (
                                            <>
                                                <View style={styles.detailRow}>
                                                    <Text style={styles.detailLabel}>Pickup Date:</Text>
                                                    <Text style={styles.detailValue}>{formatDate(selectedBooking.pickup_date)}</Text>
                                                </View>
                                                <View style={styles.detailRow}>
                                                    <Text style={styles.detailLabel}>Return Date:</Text>
                                                    <Text style={styles.detailValue}>{formatDate(selectedBooking.return_date)}</Text>
                                                </View>
                                                {selectedBooking.rental_days && (
                                                    <View style={styles.detailRow}>
                                                        <Text style={styles.detailLabel}>Rental Period:</Text>
                                                        <Text style={styles.detailValue}>{selectedBooking.rental_days} day{selectedBooking.rental_days > 1 ? 's' : ''}</Text>
                                                    </View>
                                                )}
                                            </>
                                        ) : (
                                            <View style={styles.detailRow}>
                                                <Text style={styles.detailLabel}>Booking Date:</Text>
                                                <Text style={styles.detailValue}>{formatDate(selectedBooking.date)}</Text>
                                            </View>
                                        )}
                                        
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Created:</Text>
                                            <Text style={styles.detailValue}>{formatDate(selectedBooking.booking_date || selectedBooking.created_at)}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.customerSection}>
                                        <Text style={styles.sectionTitle}>Customer Information</Text>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Name:</Text>
                                            <Text style={styles.detailValue}>{selectedBooking.name}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Email:</Text>
                                            <Text style={styles.detailValue}>{selectedBooking.email}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Phone:</Text>
                                            <Text style={styles.detailValue}>{selectedBooking.phone}</Text>
                                        </View>
                                        {selectedBooking.notes && (
                                            <View style={styles.notesSection}>
                                                <Text style={styles.detailLabel}>Notes:</Text>
                                                <Text style={styles.notesText}>{selectedBooking.notes}</Text>
                                            </View>
                                        )}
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
        paddingBottom: 16,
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
    newBookingButton: {
        backgroundColor: "#007AFF",
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    newBookingButtonText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "bold",
    },
    filterScroll: {
        marginTop: 8,
    },
    filterScrollContent: {
        paddingRight: 20,
    },
    filterButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#f5f5f5",
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        marginRight: 12,
        borderWidth: 1,
        borderColor: "transparent",
    },
    filterButtonActive: {
        backgroundColor: "#007AFF",
        borderColor: "#007AFF",
    },
    filterText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#666",
        marginRight: 6,
    },
    filterTextActive: {
        color: "#fff",
    },
    filterCount: {
        backgroundColor: "rgba(255,255,255,0.3)",
        borderRadius: 10,
        paddingHorizontal: 6,
        paddingVertical: 2,
        minWidth: 20,
        alignItems: "center",
    },
    filterCountActive: {
        backgroundColor: "rgba(255,255,255,0.4)",
    },
    filterCountText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#fff",
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 20,
        paddingHorizontal: 15,
    },
    loadingContainer: {
        alignItems: "center",
        paddingVertical: 60,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: "#666",
    },
    bookingCard: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    bookingHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 12,
    },
    carInfo: {
        flex: 1,
    },
    carName: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#1a1a1a",
        marginBottom: 4,
    },
    bookingDate: {
        fontSize: 14,
        color: "#666",
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#fff",
    },
    bookingDetails: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 8,
    },
    detailText: {
        fontSize: 14,
        color: "#666",
    },
    rentalInfo: {
        marginTop: 8,
    },
    rentalDaysText: {
        fontSize: 12,
        color: "#007AFF",
        fontWeight: "500",
    },
    emptyState: {
        alignItems: "center",
        paddingVertical: 80,
        paddingHorizontal: 40,
        marginTop: 40,
    },
    emptyStateEmoji: {
        fontSize: 64,
        marginBottom: 16,
        opacity: 0.5,
    },
    emptyStateTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#1a1a1a",
        marginBottom: 8,
        textAlign: "center",
    },
    emptyStateSubtitle: {
        fontSize: 14,
        color: "#666",
        marginBottom: 24,
        textAlign: "center",
        lineHeight: 20,
    },
    browseButton: {
        backgroundColor: "#007AFF",
        borderRadius: 12,
        paddingHorizontal: 24,
        paddingVertical: 12,
    },
    browseButtonText: {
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
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f0",
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#1a1a1a",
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
    modalBody: {
        padding: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#1a1a1a",
        marginBottom: 16,
    },
    carSection: {
        marginBottom: 24,
    },
    carNameLarge: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#1a1a1a",
        marginBottom: 4,
    },
    carPrice: {
        fontSize: 16,
        color: "#007AFF",
        fontWeight: "600",
    },
    bookingSection: {
        marginBottom: 24,
    },
    customerSection: {
        marginBottom: 24,
    },
    detailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    detailLabel: {
        fontSize: 14,
        color: "#666",
        fontWeight: "500",
    },
    detailValue: {
        fontSize: 14,
        color: "#1a1a1a",
        fontWeight: "600",
    },
    notesSection: {
        marginTop: 8,
    },
    notesText: {
        fontSize: 14,
        color: "#1a1a1a",
        marginTop: 4,
        lineHeight: 20,
    },
});