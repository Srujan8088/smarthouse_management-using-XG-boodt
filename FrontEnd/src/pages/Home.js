import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import AnimatedCounter from '../components/AnimatedCounter';
import { stats } from '../data/mockData';

const features = [
  {
    title: 'AI Model Training',
    description: 'Build and train custom AI models for energy optimization using our intuitive interface',
    icon: '🧠'
  },
  {
    title: 'Real-time AI Execution',
    description: 'Deploy and run AI models in real-time for instant energy insights and automation',
    icon: '⚡'
  },
  {
    title: 'Conversational AI',
    description: 'Get insights and control your energy systems through natural language conversations',
    icon: '💬'
  },
  {
    title: 'AI Explainability',
    description: 'Understand how AI makes decisions with transparent and interpretable models',
    icon: '🔍'
  },
  {
    title: 'AI Marketplace',
    description: 'Discover and share pre-trained AI models for various energy management tasks',
    icon: '🏪'
  },
  {
    title: 'Energy Forecasting',
    description: 'Predict future energy consumption and optimize your energy usage patterns',
    icon: '📈'
  },
  {
    title: 'What-If Analysis',
    description: 'Simulate different scenarios to understand potential energy impacts',
    icon: '🔮'
  },
  {
    title: 'Advanced AI Analytics',
    description: 'Leverage advanced AI to gain deep insights into your energy consumption patterns and optimize efficiency',
    icon: '🤖'
  },
  {
    title: 'Performance Monitoring',
    description: 'Track and analyze the performance of your AI models and energy systems',
    icon: '📊'
  },
  {
    title: 'Advanced Analytics',
    description: 'Dive deep into your energy data with advanced visualization and analysis tools',
    icon: '📊'
  }
];

const featureRoutes = {
  'AI Model Training': '/creator',
  'Real-time AI Execution': '/ai-engine',
  'Conversational AI': '/ai-chat',
  'AI Explainability': '/ai-explainability',
  'AI Marketplace': '/ai-marketplace',
  'Advanced Analytics': '/advanced-analytics',
  'Energy Forecasting': '/forecasting',
  'What-If Analysis': '/whatif',
  'Advanced AI Analytics': '/advanced-analytics',
  'Performance Monitoring': '/models'
};

const hiddenFeatureTitles = new Set([
  'Performance Monitoring',
  'Advanced Analytics'
]);

const Home = () => {
  const heroRef = useRef(null);
  const featuresRef = useRef(null);
  const statsRef = useRef(null);

  const featuresInView = useInView(featuresRef, { once: true });
  const statsInView = useInView(statsRef, { once: true });

  return (
    <div className="pt-16 md:pt-20">
      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-tech-pattern" />
        <div className="absolute inset-0 bg-gradient-to-br from-dark-bg via-transparent to-accent-primary/5" />
        
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-accent-primary/10 rounded-full blur-3xl animate-pulse-glow" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-secondary/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative z-10 container-custom text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold mb-6">
              Enterprise{' '}
              <span className="text-gradient">AI Platform</span>
              <br />
              for Smart Energy
            </h1>
            <p className="text-lg md:text-xl text-text-secondary mb-8 max-w-2xl mx-auto">
              Complete AI ecosystem for energy management: Build, train, deploy, and collaborate on AI models.
              Real-time execution, conversational AI, explainable decisions, and model marketplace.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <Link to="/ai-engine" className="btn-primary text-lg px-8 py-4">
                🧠 Launch AI Engine
              </Link>
              <Link to="/creator" className="btn-secondary text-lg px-8 py-4">
                🏗️ Create AI Models
              </Link>
              <Link to="/ai-chat" className="btn-ghost text-lg px-8 py-4">
                💬 Chat with AI
              </Link>
            </div>

            {/* AI Platform Features */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              <div className="text-center p-4 bg-dark-card/50 rounded-lg border border-dark-border">
                <div className="text-2xl mb-2">🤖</div>
                <div className="text-sm font-medium text-accent-primary">AI Engine</div>
                <div className="text-xs text-text-muted">Real-time execution</div>
              </div>
              <div className="text-center p-4 bg-dark-card/50 rounded-lg border border-dark-border">
                <div className="text-2xl mb-2">💬</div>
                <div className="text-sm font-medium text-accent-secondary">AI Chat</div>
                <div className="text-xs text-text-muted">Conversational AI</div>
              </div>
              <div className="text-center p-4 bg-dark-card/50 rounded-lg border border-dark-border">
                <div className="text-2xl mb-2">🔍</div>
                <div className="text-sm font-medium text-accent-tertiary">AI Explain</div>
                <div className="text-xs text-text-muted">Decision paths</div>
              </div>
              <div className="text-center p-4 bg-dark-card/50 rounded-lg border border-dark-border">
                <div className="text-2xl mb-2">🏪</div>
                <div className="text-sm font-medium text-green-400">AI Market</div>
                <div className="text-xs text-text-muted">Model sharing</div>
              </div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="section-padding bg-dark-surface">
        <div className="container-custom">
          <div className="grid grid-cols-3 gap-4 md:gap-8">
            {stats.slice(1).map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={statsInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-2xl md:text-4xl mb-2">{stat.icon}</div>
                <div className="text-xl md:text-3xl lg:text-4xl mb-1 font-bold">
                  <AnimatedCounter end={stat.number} duration={2} />
                </div>
                <div className="text-text-secondary text-xs md:text-base lg:text-lg">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section ref={featuresRef} className="section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={featuresInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Complete <span className="text-gradient">AI Ecosystem</span> for Energy Management
            </h2>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              From AI model creation to deployment, experience the full lifecycle of AI-powered energy management.
              Build, train, explain, and collaborate on intelligent energy solutions.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 gap-6 md:gap-8 max-w-4xl mx-auto">
            {features.filter(feature => !hiddenFeatureTitles.has(feature.title)).map((feature, index) => {
              const route = featureRoutes[feature.title];
              const card = (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={featuresInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="card text-left group focus-within:ring-2 focus-within:ring-accent-primary focus-within:ring-offset-2 focus-within:ring-offset-dark-bg"
                >
                  <div className="text-2xl md:text-4xl mb-3">{feature.icon}</div>
                  <h3 className="text-lg md:text-xl font-semibold text-text-primary mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm md:text-base text-text-secondary">
                    {feature.description}
                  </p>
                </motion.div>
              );

              if (route) {
                return (
                  <Link
                    key={feature.title}
                    to={route}
                    className="block focus:outline-none"
                  >
                    {card}
                  </Link>
                );
              }

              return (
                <div key={feature.title}>
                  {card}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI Studio Section */}
      <section className="section-padding bg-dark-surface">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              AI <span className="text-gradient">Model Studio</span>
            </h2>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto mb-8">
              Create, train, and deploy custom AI models with our comprehensive development environment.
              From data upload to production deployment in minutes.
            </p>
            <Link to="/creator" className="btn-primary text-lg px-8 py-4">
              🏗️ Open AI Studio
            </Link>
          </motion.div>
        </div>
      </section>

    </div>
  );
};

export default Home;
