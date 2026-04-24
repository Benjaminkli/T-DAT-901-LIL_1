# ⚛️ CryptoViz Web UI

Modern, real-time dashboard for crypto news sentiment analysis. Built with React 19, TypeScript, and TanStack Router. Features live WebSocket updates, interactive charts, and comprehensive analytics.

## 🎯 Features

### 📡 Real-Time Dashboard

- **WebSocket STOMP Connection**: Live updates via WebSocket
- **Live Metrics**: Connection indicator + auto-updating metrics
- **Polarity Chart**: Bullish/Bearish market analysis with Net Polarity Score
- **Sentiment Distribution**: Interactive pie chart (positive/negative/neutral)
- **Risk Levels**: Bar chart with average risk score
- **Alerts Stream**: Real-time alerts with urgency levels
- **Latest Articles**: Live feed of new articles
- **Top Cryptos**: Top 10 most mentioned cryptocurrencies

### 📰 Articles Management

- **Paginated List**: Display with configurable pagination
- **Advanced Search**: By title or summary
- **Filters**: By sentiment and risk level
- **Detailed Analysis**: Complete view of each article analysis

### 📊 Analytics Overview

- **Global Statistics**: Overview of all metrics
- **Trend Charts**: Distribution and evolution graphs
- **Risk Articles**: List of critical articles

## 🛠️ Tech Stack

- **React 19** with TypeScript
- **TanStack Router** for routing
- **Vite** as bundler
- **Tailwind CSS** for styling
- **shadcn/ui** for UI components
- **Recharts** for charts
- **STOMP.js** for WebSocket
- **date-fns** for date formatting

## 🚀 Quick Start

### With Docker (Recommended)

```bash
# Start all services
docker compose up -d

# Access the application
open http://localhost:80
```

### Local Development

#### Prerequisites

- **Node.js 18+**
- **npm** or **pnpm**

#### Setup

```bash
# Navigate to web-ui directory
cd web-ui

# Install dependencies
npm install

# Start dev server
npm run dev

# Access the application
open http://localhost:5173
```

## 📦 Scripts

```bash
# Development
npm run dev              # Start dev server with HMR

# Build
npm run build            # Build for production
npm run preview          # Preview production build

# Code Quality
npm run lint             # Run ESLint
npm run type-check       # TypeScript type checking

# Format
npm run format           # Format code with Prettier
```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in `web-ui/` directory:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:8080
VITE_WS_BASE_URL=ws://localhost:8080/ws

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_REALTIME=true
```

### API Endpoints

| Type          | Endpoint                           | Description       |
| ------------- | ---------------------------------- | ----------------- |
| **REST API**  | `http://localhost:8080/api`        | Backend REST API  |
| **WebSocket** | `ws://localhost:8080/ws`           | STOMP WebSocket   |
| **Swagger**   | `http://localhost:8080/swagger-ui` | API documentation |

## 📦 Project Structure

```
web-ui/
├── public/              # Static assets
├── src/
│   ├── components/      # React components
│   │   ├── ui/          # shadcn/ui components
│   │   ├── polarity-chart.tsx
│   │   ├── sentiment-distribution.tsx
│   │   ├── risk-levels-chart.tsx
│   │   ├── real-time-metrics.tsx
│   │   ├── alert-banner.tsx
│   │   ├── alerts-stream.tsx
│   │   ├── latest-articles.tsx
│   │   ├── article-card.tsx
│   │   ├── stats-card.tsx
│   │   └── mode-toggle.tsx
│   ├── hooks/           # Custom React hooks
│   │   └── websocket.ts # WebSocket STOMP hook
│   ├── lib/             # Utility functions
│   │   └── utils.ts
│   ├── routes/          # TanStack Router pages
│   │   ├── index.tsx    # Real-Time Dashboard
│   │   ├── articles.tsx # Articles List
│   │   └── analytics.tsx # Analytics Overview
│   ├── services/        # API services
│   │   └── api.ts       # API client
│   ├── types/           # TypeScript types
│   │   └── api.ts       # API types
│   ├── index.css        # Global styles
│   ├── main.tsx         # Entry point
│   └── routeTree.gen.ts # Generated routes
├── components.json      # shadcn/ui config
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── Dockerfile
└── README.md
```

## 🎨 UI Components

### Built with shadcn/ui

The project uses [shadcn/ui](https://ui.shadcn.com/) components:

- **Button**: Primary actions
- **Card**: Content containers
- **Table**: Data tables
- **Badge**: Status indicators
- **Input**: Form inputs
- **Select**: Dropdowns
- **Dialog**: Modals
- **Tabs**: Tab navigation
- **Alert**: Notifications
- **Skeleton**: Loading states

### Custom Components

- **PolarityChart**: Market sentiment visualization
- **SentimentDistribution**: Pie chart for sentiment
- **RiskLevelsChart**: Risk distribution bar chart
- **RealTimeMetrics**: Live metrics display
- **AlertsStream**: Real-time alerts feed
- **LatestArticles**: New articles stream
- **ArticleCard**: Article display card
- **StatsCard**: Metric cards

## 📡 WebSocket Integration

### Connection

```typescript
import { useWebSocket } from '@/hooks/websocket';

function Dashboard() {
  const {
    isConnected,
    metrics,
    alerts,
    articles
  } = useWebSocket();

  return (
    <div>
      {isConnected && <p>Connected ✅</p>}
      <div>Metrics: {JSON.stringify(metrics)}</div>
    </div>
  );
}
```

### Topics

| Topic                 | Data            | Update Frequency |
| --------------------- | --------------- | ---------------- |
| `/topic/metrics`      | Live metrics    | Every 5s         |
| `/topic/articles/new` | New articles    | Real-time        |
| `/topic/alerts`       | Security alerts | Real-time        |

## 🐳 Docker

### Build Image

```bash
docker build -f web-ui/Dockerfile -t cryptoviz-web .
```

### Run Container

```bash
docker run -d \
  --name web \
  -p 80:80 \
  cryptoviz-web
```

### Production with Nginx

The Docker image includes Nginx configuration for:

- Single Page Application routing
- Gzip compression
- Static asset caching
- API proxy (optional)

## 📊 Features in Detail

### Real-Time Dashboard

Navigate to `/` to see:

1. **Connection Status**: Green when connected to WebSocket
2. **Polarity Chart**: Shows bullish vs bearish sentiment over time
3. **Sentiment Distribution**: Percentage breakdown of sentiments
4. **Risk Levels**: Distribution of risk categories
5. **Live Alerts**: Critical and warning alerts as they happen
6. **Latest Articles**: Stream of new articles with sentiment badges
7. **Top Cryptos**: Most mentioned cryptocurrencies

### Articles Page

Navigate to `/articles` for:

- **Search**: Full-text search in titles and summaries
- **Filters**: Filter by sentiment (positive/negative/neutral) and risk level
- **Pagination**: Navigate through pages of articles
- **Details**: Click on any article to see full analysis

### Analytics Page

Navigate to `/analytics` for:

- **Overview Cards**: Total articles, average sentiment, risk distribution
- **Charts**: Various visualizations of data trends
- **Insights**: Key findings and patterns

## 🧪 Testing

```bash
# Run tests (if configured)
npm test

# Run tests in watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

## 🔍 Troubleshooting

### WebSocket Not Connecting

```bash
# Check backend is running
curl http://localhost:8080/actuator/health

# Test WebSocket endpoint
wscat -c ws://localhost:8080/ws
```

### API Calls Failing

```bash
# Check API is accessible
curl http://localhost:8080/api/articles

# Check CORS configuration
curl -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -X OPTIONS \
  http://localhost:8080/api/articles
```

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf .vite node_modules/.vite

# Rebuild
npm run build
```

## 📚 Additional Documentation

- [REALTIME_DASHBOARD.md](./REALTIME_DASHBOARD.md) - Real-time dashboard details
- [GUIDE_COMPLET.md](./GUIDE_COMPLET.md) - Complete user guide
- [DASHBOARD_README.md](./DASHBOARD_README.md) - Original dashboard docs
- [../DEPLOYMENT.md](../DEPLOYMENT.md) - Production deployment guide
- [../ARCHITECTURE.md](../ARCHITECTURE.md) - System architecture overview

## 🎨 Styling

### Tailwind CSS

The project uses Tailwind CSS with a custom configuration:

```javascript
// tailwind.config.js
module.exports = {
  darkMode: 'class', // Support for dark mode
  theme: {
    extend: {
      colors: {
        // Custom color palette
      }
    }
  },
  plugins: [require('@tailwindcss/typography')]
}
```

### Dark Mode

Toggle between light and dark mode using the `ModeToggle` component in the header.

## 🚀 Deployment

### Production Build

```bash
# Build for production
npm run build

# Output directory: dist/
```

### Deploy to Netlify/Vercel

```bash
# Netlify
netlify deploy --prod

# Vercel
vercel --prod
```

### Deploy with Docker

See [../DEPLOYMENT.md](../DEPLOYMENT.md) for complete production deployment guide.

## 🛠️ Development Tools

### VS Code Extensions (Recommended)

- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Tailwind CSS IntelliSense**: Tailwind autocomplete
- **TypeScript**: Enhanced TS support
- **Auto Rename Tag**: HTML tag renaming

### Browser Extensions (Recommended)

- **React Developer Tools**: React debugging
- **Redux DevTools**: State debugging (if using Redux)

## 📄 License

This project is part of the CryptoViz platform.

## 👥 Authors

Epitech T-DAT-901 Team

---

**Status**: Production Ready ✅  
**Version**: 1.0.0  
**Last Updated**: November 4, 2025
