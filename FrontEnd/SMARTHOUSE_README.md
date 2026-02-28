# SmartHouse AI - Digital Twin Platform

An AI-powered SmartHouse digital twin platform for intelligent home energy management, built with React and integrated with advanced machine learning capabilities.

## 🏠 Overview

SmartHouse AI is a comprehensive digital twin platform that monitors, analyzes, and optimizes home energy consumption using advanced AI insights. The platform provides real-time forecasting, anomaly detection, what-if scenario analysis, and intelligent recommendations to help homeowners reduce energy costs and improve efficiency.

## ✨ Key Features

### 🔮 AI-Powered Forecasting
- **XGBoost Models**: 94%+ accuracy in energy consumption predictions
- **Multi-timeframe**: 7, 30, and 90-day forecasts
- **Confidence Intervals**: Real-time model confidence scoring
- **Seasonal Patterns**: Automatic detection of usage trends

### 📊 Real-time Monitoring
- **Live Dashboard**: Real-time energy usage tracking
- **Appliance Breakdown**: Individual appliance consumption analysis
- **Usage Patterns**: Historical data visualization
- **Cost Tracking**: BESCOM slab rate calculations

### ⚠️ Anomaly Detection
- **Isolation Forest**: ML-based anomaly detection
- **Smart Alerts**: Automatic issue identification
- **Performance Monitoring**: Appliance efficiency tracking
- **Maintenance Suggestions**: Proactive recommendations

### 🤔 What-If Analysis
- **Scenario Simulation**: Test different usage patterns
- **Cost Impact**: Real-time cost calculations
- **Optimization**: Find optimal energy usage strategies
- **Preset Scenarios**: Energy Saver, Summer Mode, Work From Home

### 💡 Intelligent Recommendations
- **AI-Generated**: Personalized energy-saving suggestions
- **Implementation Guides**: Step-by-step instructions
- **ROI Calculations**: Savings projections
- **Difficulty Ratings**: Easy, Medium, Hard classifications

### 🔌 Appliance Profiling
- **Efficiency Scoring**: A+ to C grade system
- **Performance Tracking**: Long-term efficiency monitoring
- **Usage Analytics**: Detailed consumption patterns
- **Maintenance Alerts**: Proactive issue detection

## 🛠 Tech Stack

### Frontend
- **React 18**: Modern functional components with hooks
- **React Router DOM**: Client-side routing
- **Tailwind CSS**: Utility-first styling with custom design system
- **Framer Motion**: Smooth animations and micro-interactions

### Backend Integration Ready
- **Service Layer**: Abstracted API calls with mock data fallback
- **Data Models**: Structured for easy backend integration
- **Error Handling**: Graceful fallbacks and error states
- **Real-time Updates**: Ready for WebSocket integration

### AI/ML Features (Backend)
- **XGBoost**: Energy consumption forecasting
- **Isolation Forest**: Anomaly detection
- **Feature Engineering**: Lag, rolling averages, seasonal patterns
- **Model Persistence**: Automated model saving and loading

## 📦 Installation & Setup

1. **Clone the repository:**
```bash
git clone <repository-url>
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the development server:**
```bash
npm start
```

4. **Open your browser:**
Navigate to [http://localhost:3000](http://localhost:3000)

## 🎨 Design System

### Color Palette
```css
/* Dark Theme */
--dark-bg: #0a0a0a
--dark-surface: #1a1a1a
--dark-card: #2a2a2a
--dark-border: #3a3a3a

/* Accent Colors */
--accent-primary: #00ff88    /* Electric Green */
--accent-secondary: #00d4ff  /* Cyan Blue */
--accent-tertiary: #ff0080   /* Hot Pink */

/* Text Colors */
--text-primary: #ffffff
--text-secondary: #b0b0b0
--text-muted: #808080
```

### Typography
- **Display Font**: Space Grotesk (headings)
- **Body Font**: Inter (body text)
- **Responsive Scaling**: Fluid typography system

## 📁 Project Structure

```
src/
├── components/              # Reusable UI components
│   ├── Navbar.js           # Navigation with SmartHouse links
│   ├── Footer.js           # Footer with platform info
│   ├── CourseCard.js       # Flexible card component
│   ├── TestimonialCard.js  # Client testimonials
│   ├── LoadingSpinner.js   # Loading animations
│   └── AnimatedCounter.js  # Number animations
├── pages/                  # Main application pages
│   ├── Home.js             # Landing page
│   ├── SmartHouse.js       # Main dashboard
│   ├── Forecasting.js      # AI forecasting interface
│   ├── WhatIf.js           # Scenario analysis
│   ├── Analytics.js        # Advanced analytics
│   ├── Models.js           # Digital twin models
│   └── ...
├── services/               # API and data services
│   └── smartHouseService.js # Backend integration layer
├── data/
│   └── mockData.js         # Sample data and models
└── ...
```

## 🚀 Available Scripts

```bash
# Development
npm start          # Start development server
npm build          # Build for production
npm test           # Run test suite
npm eject          # Eject from CRA (irreversible)
```

## 🔧 Backend Integration

The frontend is designed to seamlessly integrate with your Python backend:

### Service Layer
```javascript
// smartHouseService.js provides:
- getUsageData(days)
- getForecastData(days)
- getAnomalies()
- getRecommendations()
- runWhatIfScenario(adjustments)
```

### API Endpoints (Expected)
```
GET  /api/usage?days=30        # Historical usage data
GET  /api/forecast?days=30     # AI predictions
GET  /api/anomalies           # Anomaly detection results
GET  /api/recommendations     # AI recommendations
POST /api/whatif              # Scenario analysis
GET  /api/appliances          # Appliance data
```

### Environment Variables
```bash
REACT_APP_API_URL=http://localhost:8000  # Backend URL
```

## 📱 Responsive Design

### Breakpoints
- **Mobile**: `< 768px` - Single column, hamburger menu
- **Tablet**: `768px - 1024px` - Two columns, condensed nav
- **Desktop**: `> 1024px` - Full layout, expanded features

### Mobile Optimizations
- Touch-friendly controls (44px minimum)
- Swipe gestures for charts
- Optimized data tables
- Collapsible sections

## 🎯 Key Pages Overview

### 🏠 SmartHouse Dashboard
- Real-time energy metrics
- Appliance breakdown visualization
- Anomaly alerts
- Quick action cards

### 🔮 Forecasting
- AI model information
- Multi-timeframe predictions
- Confidence intervals
- Detailed forecast tables

### 🤔 What-If Analysis
- Interactive appliance sliders
- Real-time cost calculations
- Scenario presets
- 30-day projections

### 📊 Analytics
- Efficiency scoring
- AI recommendations
- Appliance profiling
- Usage statistics

## 🔒 Security & Privacy

- **Data Protection**: No sensitive data stored locally
- **API Security**: Ready for JWT authentication
- **Privacy First**: User data handled according to best practices
- **Secure Defaults**: All external requests validated

## 🚀 Performance

- **Code Splitting**: Route-based lazy loading
- **Optimized Images**: Responsive image loading
- **Caching**: Service worker ready
- **Bundle Size**: Optimized for fast loading

## 🎨 Customization

### Theming
```javascript
// tailwind.config.js
extend: {
  colors: {
    'accent-primary': '#your-color',
    // Customize accent colors
  }
}
```

### Adding Features
1. Create component in appropriate directory
2. Add to routing in `App.js`
3. Update navigation in `Navbar.js`
4. Add service methods if needed

## 🐛 Troubleshooting

### Common Issues
1. **Tailwind not working**: Ensure PostCSS is configured
2. **API calls failing**: Check CORS settings on backend
3. **Animations not smooth**: Verify Framer Motion installation

### Development Tips
- Use React DevTools for debugging
- Check browser console for errors
- Verify API responses in Network tab

## 📈 Future Enhancements

- [ ] Real-time WebSocket integration
- [ ] Mobile app (React Native)
- [ ] Advanced ML model selection
- [ ] Multi-home management
- [ ] Energy trading features
- [ ] IoT device integration
- [ ] Voice control (Alexa/Google)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **XGBoost Team**: For the excellent ML library
- **Tailwind CSS**: For the utility-first CSS framework
- **Framer Motion**: For smooth animations
- **React Team**: For the amazing framework

---

**Built with ❤️ for intelligent home energy management**
