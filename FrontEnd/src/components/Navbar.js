import React, { useState, useMemo, useCallback, memo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  // Memoize navItems to prevent recreation on every render
  const navItems = useMemo(() => [
    { name: 'Home', path: '/' },
    { name: 'SmartHouse', path: '/smarthouse' },
    { name: 'AI Engine', path: '/ai-engine' },
    { name: 'AI Chat', path: '/ai-chat' },
    { name: 'AI Explain', path: '/ai-explainability' },
    { name: 'AI Market', path: '/ai-marketplace' },
    { name: 'Forecasting', path: '/forecasting' },
    { name: 'What-If', path: '/whatif' },
    { name: 'Advanced AI', path: '/advanced-analytics' },
    { name: 'Models', path: '/models' },
    { name: 'AI Studio', path: '/creator' },
  ], []);

  // Memoize isActive function
  const isActive = useCallback((path) => location.pathname === path, [location.pathname]);

  // Handle menu toggle
  const handleMenuToggle = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  // Handle menu close
  const handleMenuClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <nav className="navbar-instant fixed top-0 left-0 right-0 z-50 bg-dark-bg/90 backdrop-blur-sm">
      <div className="container-custom">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-accent-primary rounded"
            aria-label="Home"
          >
            <div className="w-8 h-8 bg-gradient-to-r from-accent-primary to-accent-secondary rounded-lg flex items-center justify-center">
              <span className="text-dark-bg font-bold text-lg">A</span>
            </div>
            <span className="text-xl font-display font-bold text-gradient">
              AI-Powered Digital Twin Platform
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                aria-current={isActive(item.path) ? 'page' : undefined}
                className={`relative font-medium transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 focus:ring-offset-dark-bg rounded px-2 py-1 ${
                  isActive(item.path)
                    ? 'text-accent-primary'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {item.name}
                {isActive(item.path) && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-accent-primary"
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={handleMenuToggle}
            className="md:hidden p-2 text-text-secondary hover:text-text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 focus:ring-offset-dark-bg rounded"
            aria-label="Toggle menu"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              {isOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-dark-border bg-dark-surface"
              aria-hidden={!isOpen}
            >
              <div className="py-4 space-y-2">
                {navItems.map((item) => (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={handleMenuClose}
                    aria-current={isActive(item.path) ? 'page' : undefined}
                    className={`block px-4 py-3 font-medium transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 focus:ring-offset-dark-surface rounded mx-2 ${
                      isActive(item.path)
                        ? 'text-accent-primary bg-accent-primary/10'
                        : 'text-text-secondary hover:text-text-primary hover:bg-dark-card'
                    }`}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

Navbar.propTypes = {
  // Add any props if needed in the future
};

export default memo(Navbar);
