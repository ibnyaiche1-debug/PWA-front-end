# Gym App - Progressive Web App (PWA)

<div align="center">

![Gym App Banner](images/icon-512x512.svg)

**Une salle de sport premium dans votre poche**

[![PWA](https://img.shields.io/badge/PWA-Yes-00ff88)](https://web.dev/progressive-web-apps/)
[![License](https://img.shields.io/badge/License-MIT-blue)](LICENSE)
[![Version](https://img.shields.io/badge/Version-2.0.0-00ff88)](https://github.com/gymapp/gymapp/releases)

</div>

## 📋 Table des matières

- [Aperçu](#aperçu)
- [Fonctionnalités](#fonctionnalités)
- [Technologies utilisées](#technologies-utilisées)
- [Installation](#installation)
- [Développement](#développement)
- [Build et Déploiement](#build-et-déploiement)
- [Structure du projet](#structure-du-projet)
- [PWA Features](#pwa-features)
- [Performance](#performance)
- [Accessibilité](#accessibilité)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Aperçu

Gym App is a modern, responsive Progressive Web App for a premium fitness center. The application features a sleek dark theme with neon green accents, providing an engaging user experience across all devices.

### Key Highlights

- **24/7 Access** - Open round the clock for Premium members
- **Professional Equipment** - Over 200 machines and free weights
- **Certified Coaches** - 45+ professional trainers
- **Group Classes** - 120+ classes per week
- **Premium Spa** - Sauna, hammam, jacuzzi, and more

## ✨ Fonctionnalités

### Core Features

- 🏠 **Responsive Design** - Works seamlessly on all devices
- 📱 **PWA Support** - Installable on home screen
- 🌐 **Offline Support** - Works without internet connection
- 🔔 **Push Notifications** - Stay updated with latest offers
- 📝 **Online Booking** - Book classes and subscriptions
- 💳 **Secure Payments** - Encrypted payment processing
- 📊 **Progress Tracking** - Monitor your fitness journey

### New in v2.0

- 📅 **Class Schedule** - Interactive weekly schedule table
- 💬 **Testimonials** - Member success stories
- ❓ **FAQ Section** - Common questions answered
- ♿ **Enhanced Accessibility** - WCAG 2.1 AA compliance
- 🎨 **Light/Dark Mode** - Auto-switching based on system preference
- 🚀 **Performance Optimized** - Improved Core Web Vitals

## 🛠 Technologies utilisées

### Frontend

- **HTML5** - Semantic markup with ARIA labels
- **CSS3** - Custom properties, Flexbox, Grid
- **JavaScript (ES6+)** - Modern vanilla JavaScript
- **Bootstrap 5.3.2** - Responsive grid and components
- **Font Awesome 6.5.1** - Icon library

### PWA

- **Service Worker** - Advanced caching strategies
- **Web App Manifest** - Installability and metadata
- **IndexedDB** - Offline data storage
- **Background Sync** - Offline form submissions

### Fonts

- **Orbitron** - Display/headings
- **Inter** - Body text

## 📦 Installation

### Prerequisites

- Node.js (v14 or higher) - for development server
- A modern web browser with PWA support
- HTTPS or localhost for Service Worker

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/gymapp/gymapp.git
   cd gymapp
   ```

2. **Start a local server**
   ```bash
   # Using Python
   python -m http.server 8000

   # Using Node.js (npx)
   npx serve

   # Using PHP
   php -S localhost:8000
   ```

3. **Open in browser**
   ```
   http://localhost:8000
   ```

### Using Docker

```bash
# Build and run
docker build -t gym-app .
docker run -p 8080:80 gym-app
```

## 👨‍💻 Développement

### Project Structure

```
gymapp/
├── index.html              # Main HTML file
├── manifest.json           # PWA manifest
├── offline.html            # Offline fallback page
├── css/
│   └── styles.css          # Main stylesheet
├── js/
│   ├── app.js              # Main application script
│   └── service-worker.js   # Service worker
├── images/
│   ├── icon-*.svg          # App icons
│   └── screenshot-*.png    # PWA screenshots
└── README.md               # Documentation
```

### CSS Architecture

The CSS uses a modular approach with CSS Custom Properties:

```css
:root {
  /* Colors */
  --neon: #00ff88;
  --dark: #0a0a0a;
  
  /* Spacing */
  --spacing-md: 1rem;
  
  /* Typography */
  --font-primary: "Inter", sans-serif;
  --font-display: "Orbitron", sans-serif;
}
```

### JavaScript Modules

The application is organized into functional modules:

- **Loader** - Initial loading animation
- **Navigation** - Scroll effects and mobile menu
- **Animations** - Counter and reveal animations
- **Forms** - Validation and submission handling
- **PWA** - Service worker registration and install prompt
- **Accessibility** - Keyboard navigation and ARIA

## 🚀 Build et Déploiement

### Production Build

The application is ready for production as-is. For optimal performance:

1. **Minify assets**
   ```bash
   # CSS
   cleancss css/styles.css -o css/styles.min.css

   # JavaScript
   terser js/app.js -o js/app.min.js
   terser js/service-worker.js -o js/service-worker.min.js
   ```

2. **Optimize images**
   ```bash
   # Convert SVG to multiple sizes
   # Generate WebP versions
   ```

### Deployment Options

#### Static Hosting

Deploy to any static hosting service:

- **Netlify** - Drag and drop or connect Git
- **Vercel** - Automatic deployments from Git
- **GitHub Pages** - Free hosting for static sites
- **AWS S3 + CloudFront** - Scalable CDN

#### Environment Variables

Create a `.env` file for configuration:

```env
API_URL=https://api.gymapp.fr
PUSH_NOTIFICATIONS_KEY=your-vapid-key
```

## 📱 PWA Features

### Installation

The app can be installed on:

- **Desktop** - Chrome, Edge, Firefox
- **Android** - Chrome, Samsung Internet
- **iOS** - Safari (iOS 11.3+)

### Service Worker Strategies

| Request Type | Strategy | Description |
|-------------|----------|-------------|
| Static Assets | Cache First | CSS, JS, fonts |
| API Calls | Network First | Dynamic content |
| Navigation | Network First | HTML pages |
| Images | Stale While Revalidate | Media files |

### Push Notifications

To enable push notifications:

1. Generate VAPID keys
2. Update `service-worker.js` with your public key
3. Implement subscription in `app.js`

```javascript
// Subscribe to push notifications
async function subscribeToPush() {
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: 'your-vapid-public-key'
  });
  // Send subscription to your server
}
```

## ⚡ Performance

### Core Web Vitals

| Metric | Target | Status |
|--------|--------|--------|
| LCP (Largest Contentful Paint) | < 2.5s | ✅ |
| FID (First Input Delay) | < 100ms | ✅ |
| CLS (Cumulative Layout Shift) | < 0.1 | ✅ |

### Optimization Techniques

- **Lazy Loading** - Images loaded on demand
- **Code Splitting** - Minimal critical CSS/JS
- **Preconnect** - Early connection to CDNs
- **Cache Strategies** - Intelligent caching
- **Minification** - Compressed assets

### Lighthouse Scores

```
Performance:    95+
Accessibility:  95+
Best Practices: 95+
SEO:           95+
PWA:           100
```

## ♿ Accessibilité

The application follows WCAG 2.1 AA guidelines:

### Features

- ✅ **Keyboard Navigation** - Full keyboard support
- ✅ **Screen Reader Support** - ARIA labels and roles
- ✅ **Focus Management** - Visible focus indicators
- ✅ **Color Contrast** - 4.5:1 minimum ratio
- ✅ **Reduced Motion** - Respects user preferences
- ✅ **Skip Links** - Navigation shortcuts
- ✅ **Semantic HTML** - Proper heading structure

### Testing Tools

- axe DevTools
- Lighthouse Accessibility Audit
- WAVE Evaluation Tool
- Screen readers (NVDA, VoiceOver)

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow existing code style
- Add ARIA labels for new interactive elements
- Test on multiple devices and browsers
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Modify Contact

- **Website**: [https://gymapp.fr](https://gymapp.fr)
- **Email**: contact@gymapp.fr
- **Phone**: +33 1 23 45 67 89
- **Address**: 123 Avenue de la Forme, 75015 Paris

## 🙏 Acknowledgments

- [Bootstrap](https://getbootstrap.com/) - UI Framework
- [Font Awesome](https://fontawesome.com/) - Icons
- [Google Fonts](https://fonts.google.com/) - Typography

---

<div align="center">

**Built with ❤️ by the Gym App Team**

⭐ Star this repo if you find it helpful!

</div>