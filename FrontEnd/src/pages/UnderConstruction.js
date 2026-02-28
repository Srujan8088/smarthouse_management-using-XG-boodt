import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const UnderConstruction = () => {
  return (
    <div className="pt-16 md:pt-20 min-h-screen flex items-center justify-center">
      <div className="container-custom text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* 404 Animation */}
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
            className="mb-8"
          >
            <h1 className="text-8xl md:text-9xl font-display font-bold text-gradient mb-4">
              🛠️
            </h1>
          </motion.div>

          {/* Error Message */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mb-8"
          >
            <h2 className="text-2xl md:text-3xl font-display font-bold text-text-primary mb-4">
              Under Construction
            </h2>
            <p className="text-lg text-text-secondary max-w-md mx-auto">
              The page you're looking for doesn't exist. It might have been moved, deleted, or you entered the wrong URL.
            </p>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link to="/" className="btn-primary">
              Go Home
            </Link>
            <Link to="/smarthouse" className="btn-secondary">
              View SmartHouse
            </Link>
          </motion.div>

          {/* Decorative Elements */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="mt-12 text-6xl"
          >
            🚀
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default UnderConstruction;
