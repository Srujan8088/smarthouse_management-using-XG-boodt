import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-dark-surface border-t border-dark-border">
      <p><br>
      </br></p>
      <p><br>
      </br></p>
      <div className="container-custom pt-32 pb-12 flex flex-col items-center text-center space-y-10">
        <div className="flex flex-col items-center space-y-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-accent-primary to-accent-secondary rounded-lg flex items-center justify-center">
              <span className="text-dark-bg font-bold text-lg">A</span>
            </div>
            <span className="text-xl font-display font-bold text-gradient">AI-Powered Digital Twin Platform</span>
          </div>
          <p className="text-text-secondary max-w-2xl">
            AI-powered digital twin platform for intelligent home energy management. Monitor, analyze,
            and optimize your energy consumption with advanced AI insights, real-time forecasting, and personalized
            recommendations.
          </p>
        </div>
        <p><br>
        </br></p>
        <p><br>
        </br></p>

        <div className="w-full max-w-xl">
          <h3 className="font-semibold text-text-primary mb-4 text-lg">Contact Us</h3>
          <div className="space-y-3 text-text-secondary">
            <div className="flex items-center justify-center space-x-3">
              <span className="text-accent-primary">📧</span>
              <span>contact@smarthouse-ai.com</span>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <span className="text-accent-primary">📱</span>
              <span>+91 98765 43210</span>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <span className="text-accent-primary">🌐</span>
              <span>www.smarthouse-ai.com</span>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <span className="text-accent-primary">📍</span>
              <span>Bangalore, Karnataka, India</span>
            </div>
          </div>
        </div>
      </div>
      <p><br>
      </br></p>
      <p><br>
      </br></p>
    </footer>
  );
};

export default Footer;
