import React, { createContext, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const SnackbarContext = createContext();

export const SnackbarProvider = ({ children }) => {
  const [snackbar, setSnackbar] = useState({
    isVisible: false,
    message: '',
    type: 'info', // 'info', 'success', 'warning', 'error'
    duration: 3000,
  });

  const showSnackbar = useCallback((message, type = 'info', duration = 3000) => {
    setSnackbar({
      isVisible: true,
      message,
      type,
      duration,
    });

    // Auto-hide after duration
    setTimeout(() => {
      setSnackbar(prev => ({ ...prev, isVisible: false }));
    }, duration);
  }, []);

  const hideSnackbar = useCallback(() => {
    setSnackbar(prev => ({ ...prev, isVisible: false }));
  }, []);

  const getTypeStyles = (type) => {
    const styles = {
      info: 'bg-blue-600',
      success: 'bg-green-600',
      warning: 'bg-yellow-600',
      error: 'bg-red-600',
    };
    return styles[type] || styles.info;
  };

  const contextValue = useMemo(() => ({
    showSnackbar,
    hideSnackbar,
  }), [showSnackbar, hideSnackbar]);

  return (
    <SnackbarContext.Provider value={contextValue}>
      {children}
      <AnimatePresence>
        {snackbar.isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`fixed bottom-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg text-white shadow-lg z-50 ${getTypeStyles(snackbar.type)}`}
            role="alert"
          >
            <div className="flex items-center space-x-2">
              <span>{snackbar.message}</span>
              <button 
                onClick={hideSnackbar}
                className="ml-2 p-1 rounded-full hover:bg-black/20 transition-colors"
                aria-label="Dismiss"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </SnackbarContext.Provider>
  );
};
