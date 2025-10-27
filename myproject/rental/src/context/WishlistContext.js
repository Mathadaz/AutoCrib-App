import React, { createContext, useContext, useState } from 'react';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([]);

  const addToWishlist = (car) => {
    setWishlistItems(prev => {
      const exists = prev.some(item => item.id === car.id);
      if (exists) return prev;
      
      const wishlistCar = {
        ...car,
        addedDate: new Date().toISOString().split('T')[0],
        rating: car.rating || 4.5 + (Math.random() * 0.5),
      };
      
      return [...prev, wishlistCar];
    });
  };

  const removeFromWishlist = (carId) => {
    setWishlistItems(prev => prev.filter(item => item.id !== carId));
  };

  const clearWishlist = () => {
    setWishlistItems([]);
  };

  const isInWishlist = (carId) => {
    return wishlistItems.some(item => item.id === carId);
  };

  return (
    <WishlistContext.Provider value={{
      wishlistItems,
      addToWishlist,
      removeFromWishlist,
      clearWishlist,
      isInWishlist
    }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};