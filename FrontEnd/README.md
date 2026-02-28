# TechLearn - Modern Educational Platform


## 🚀 Features

- **Modern Design**: Dark theme with electric green/cyan accents and gradients
- **Fully Responsive**: Optimized for desktop, tablet, and mobile devices
- **Smooth Animations**: Framer Motion powered micro-interactions
- **AI-Powered Forecasting**: XGBoost models for energy consumption predictions
- **Real-time Monitoring**: Live energy usage tracking with appliance breakdown
- **Anomaly Detection**: Isolation Forest-based anomaly detection
- **What-If Analysis**: Scenario simulation with cost impact calculations
- **Intelligent Recommendations**: AI-generated energy-saving suggestions
- **Appliance Profiling**: Efficiency scoring, performance tracking, and maintenance alerts
Animations are configured in individual components using Framer Motion. Common patterns:
- **Fade in**: `initial={{ opacity: 0 }} animate={{ opacity: 1 }}`
- **Slide up**: `initial={{ y: 20 }} animate={{ y: 0 }}`
- **Stagger**: Use `delay` prop for sequential animations

## 📐 Responsive Breakpoints

- **Mobile**: `< 768px`
- **Tablet**: `768px - 1024px`
- **Desktop**: `> 1024px`

All components are designed mobile-first and scale up gracefully.

## 🔧 Build & Deployment

### Development Build
```bash
npm start
```

### Production Build
```bash
npm run build
```

### Testing
```bash
npm test
```

## 🌟 Key Features Explained

### Hero Section
- Full-screen hero with animated background elements
- Gradient text effects and call-to-action buttons
- Scroll indicator with smooth animations

### Course Filtering
- Real-time search functionality
- Category and level filtering
- Sort by popularity, rating, and price

### Form Validation
- Real-time validation with error messages
- Password strength indicator
- Accessible form labels and error states

### Micro-Interactions
- Hover effects on cards and buttons
- Loading states for form submissions
- Smooth page transitions

## 🎨 Design Guidelines

### Accessibility
- Minimum 4.5:1 color contrast ratio
- Keyboard navigation support
- Screen reader friendly markup
- Focus indicators on interactive elements

### Performance
- Optimized images with placeholder fallbacks
- Lazy loading for animations
- Minimal bundle size with tree shaking

### Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES6+ features with Babel transpilation
- CSS Grid and Flexbox for layouts

## 📝 Future Enhancements

- [ ] Add dark/light mode toggle
- [ ] Implement search with autocomplete
- [ ] Add course progress tracking
- [ ] Create instructor profiles
- [ ] Add video player component
- [ ] Implement real backend integration
- [ ] Add internationalization (i18n)
- [ ] Progressive Web App (PWA) features

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

**Built with ❤️ for modern tech education**
