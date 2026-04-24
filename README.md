# 📊 CryptoViz - Real-Time Crypto News Sentiment Analysis Platform

[![Status](https://img.shields.io/badge/status-production%20ready-success)](https://github.com/your-org/cryptoviz)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Docker](https://img.shields.io/badge/docker-ready-blue)](https://www.docker.com/)

CryptoViz is a comprehensive real-time platform for analyzing cryptocurrency news sentiment. It scrapes articles from major crypto news websites, performs NLP sentiment analysis, and provides a modern dashboard with live updates via WebSocket.

## 🌟 Key Features

- **🤖 Automated Scraping**: 7 major crypto news sources scraped in real-time
- **🧠 NLP Analysis**: Stanford CoreNLP-powered sentiment analysis
- **📡 Real-Time Updates**: WebSocket STOMP for live data streaming
- **📊 Interactive Dashboard**: Modern React dashboard with live charts
- **⚡ High Performance**: Rust scraper with remote Chrome for efficiency
- **🔄 Event-Driven**: Kafka-based architecture for scalability
- **🐳 Docker Ready**: Complete Docker Compose setup for easy deployment

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      CRYPTOVIZ PLATFORM                         │
└─────────────────────────────────────────────────────────────────┘

┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│   Scraper    │      │   Backend    │      │    Web UI    │
│   (Rust)     │      │   (Java)     │      │   (React)    │
└──────┬───────┘      └──────┬───────┘      └──────┬───────┘
       │                     │                     │
       │ Kafka               │ WebSocket           │ HTTP
       ▼                     ▼                     ▼
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│    Kafka     │◄─────┤   MongoDB    │      │    Users     │
│   Articles   │      │   Storage    │      │              │
└──────────────┘      └──────────────┘      └──────────────┘

       │                     │
       ▼                     ▼
┌──────────────┐      ┌──────────────┐
│   Chrome     │      │   Conduktor  │
│   Headless   │      │   (Monitor)  │
└──────────────┘      └──────────────┘
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed architecture diagrams.

## 🚀 Quick Start

### Prerequisites

- **Docker** & **Docker Compose** (recommended)
- OR manually: **Rust**, **Java 21**, **Node.js 18+**, **MongoDB**, **Kafka**, **Chrome**

### 🐳 Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/your-org/cryptoviz.git
cd cryptoviz

# Start all services (dev environment)
docker compose up -d

# Wait ~30 seconds for services to initialize

# Access the dashboard
open http://localhost:80

# View logs
docker logs -f scraper
docker logs -f backend
docker logs -f web
```

**Services URLs:**

- 🌐 **Dashboard**: http://localhost:80
- 🔌 **API**: http://localhost:8080/api
- 📖 **Swagger**: http://localhost:8080/swagger-ui/index.html
- 📡 **WebSocket**: ws://localhost:8080/ws
- 🔍 **Kafka UI**: http://localhost:8085
- 💾 **Mongo Express**: http://localhost:8081
- 🌐 **Chrome**: http://localhost:3000

### ⚡ Production Deployment

```bash
### Scripts

- [test-chrome-setup.sh](scripts/test-chrome-setup.sh) - Linux/Mac test script
- [test-chrome-setup.ps1](scripts/test-chrome-setup.ps1) - Windows PowerShell test script
- [init-kafka.sh](scripts/init-kafka.sh) - Kafka initialization
- [clean_data.sh](scripts/clean_data.sh) - Data cleanup script
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for complete production deployment guide.

## 📦 Components

### 🦀 Scraper (Rust)

High-performance scraper for crypto news websites.

- **Technology**: Rust, Tokio, headless-chrome
- **Sources**: 7 major crypto news websites
- **Output**: Kafka (Avro serialized)
- **Deduplication**: BLAKE3 hash-based

👉 [scraper/README.md](scraper/README.md)

### ☕ Backend (Spring Boot)

REST API and WebSocket server for real-time updates.

- **Technology**: Java 21, Spring Boot 3, Stanford CoreNLP
- **Features**: NLP analysis, WebSocket, REST API
- **Storage**: MongoDB
- **Input**: Kafka consumer

👉 [cryptoviz-backend/README.md](cryptoviz-backend/README.md)

### ⚛️ Web UI (React)

Modern dashboard with real-time updates.

- **Technology**: React 19, TypeScript, TanStack Router
- **Features**: Real-time charts, WebSocket, dark mode
- **Styling**: Tailwind CSS, shadcn/ui
- **Charts**: Recharts

👉 [web-ui/README.md](web-ui/README.md)

## 🛠️ Technology Stack

| Layer                | Technology                                             |
| -------------------- | ------------------------------------------------------ |
| **Frontend**         | React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui    |
| **Backend**          | Java 21, Spring Boot 3, Spring Kafka, Spring WebSocket |
| **Scraper**          | Rust 1.89, Tokio, headless-chrome, rdkafka             |
| **Message Broker**   | Apache Kafka 3.9                                       |
| **Database**         | MongoDB 8.0                                            |
| **Browser**          | Browserless Chrome (remote)                            |
| **NLP**              | Stanford CoreNLP                                       |
| **Serialization**    | Apache Avro                                            |
| **Containerization** | Docker, Docker Compose                                 |

## 📚 Documentation

### Getting Started

- [README.md](README.md) - This file
- [DEPLOYMENT.md](DEPLOYMENT.md) - Production deployment guide
- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture diagrams
- [MIGRATION.md](MIGRATION.md) - Chrome migration details
- [README_CHANGES.md](README_CHANGES.md) - Recent changes summary

### Components

- [scraper/README.md](scraper/README.md) - Scraper documentation
- [scraper/CHROME.md](scraper/CHROME.md) - Chrome configuration
- [cryptoviz-backend/README.md](cryptoviz-backend/README.md) - Backend documentation
- [web-ui/README.md](web-ui/README.md) - Frontend documentation

### Configuration

- [.env.example](.env.example) - Environment variables template
- [compose.yml](compose.yml) - Development Docker Compose
- [compose.prod.yml](compose.prod.yml) - Production Docker Compose

### Testing

- [test-chrome-setup.sh](test-chrome-setup.sh) - Linux/Mac test script
- [test-chrome-setup.ps1](test-chrome-setup.ps1) - Windows test script

### Utilities

- [Makefile](Makefile) - Convenience commands
- [init-kafka.sh](init-kafka.sh) - Kafka initialization
- [clean_data.sh](clean_data.sh) - Data cleanup script

## 🔧 Configuration

### Environment Variables

Key variables (see [.env.example](.env.example) for all):

```bash
# MongoDB
MONGO_USER=root
MONGO_PASSWORD=changeme_in_production

# Kafka
KAFKA_BROKERS=kafka:9092
KAFKA_EXTERNAL_HOST=localhost

# Chrome
CHROME_WS_ENDPOINT=ws://chrome:3000
CHROME_TOKEN=  # Set in production!
CHROME_MAX_SESSIONS=15

# Scraper
SCRAPE_INTERVAL=30
MAX_TABS=10

# Backend
SPRING_PROFILES_ACTIVE=prod
```

### Makefile Commands

```bash
# Development
make dev          # Start dev environment
make dev-build    # Rebuild and start

# Production
make prod         # Start prod environment
make prod-build   # Rebuild and start

# Monitoring
make logs         # View logs
make health       # Health checks
make stats        # Resource usage

# Maintenance
make restart      # Restart services
make clean        # Clean up
```

## 📊 Monitoring

### Health Checks

```bash
# All services
make health

# Individual services
curl http://localhost:3000/health     # Chrome
curl http://localhost:8080/actuator/health  # Backend
curl http://localhost:80              # Web UI
```

### Logs

```bash
# All logs
make logs

# Individual services
docker logs -f scraper
docker logs -f backend
docker logs -f chrome
docker logs -f web
```

### Resource Usage

```bash
# All services
make stats

# Specific services
docker stats chrome scraper backend web
```

## 🐛 Troubleshooting

### Common Issues

#### Chrome Not Connecting

```bash
# Check Chrome health
curl http://localhost:3000/health

# Check scraper can reach Chrome
docker exec scraper curl http://chrome:3000/health

# View Chrome logs
docker logs chrome
```

#### Kafka Issues

```bash
# Check Kafka is running
docker ps | grep kafka

# List topics
docker exec kafka kafka-topics.sh --list --bootstrap-server localhost:9092

# Check consumer group
docker exec kafka kafka-consumer-groups.sh \
  --bootstrap-server localhost:9092 \
  --group cryptoviz-backend \
  --describe
```

#### MongoDB Issues

```bash
# Check MongoDB
docker ps | grep database

# Connect to MongoDB
docker exec -it database mongosh -u root -p pass

# Check collections
docker exec database mongosh -u root -p pass cryptoviz \
  --eval "db.getCollectionNames()"
```

See individual component READMEs for specific troubleshooting.

## 🧪 Testing

### Run Test Suite

```bash
# Test Chrome configuration
bash test-chrome-setup.sh  # Linux/Mac
.\test-chrome-setup.ps1    # Windows

# Test scraper
cd scraper && cargo test

# Test backend
cd cryptoviz-backend && mvn test

# Test frontend
cd web-ui && npm test
```

### Integration Testing

```bash
# Start all services
docker compose up -d

# Wait for initialization
sleep 30

# Check all services are healthy
docker ps --format "table {{.Names}}\t{{.Status}}"

# Test API
curl http://localhost:8080/api/articles

# Test WebSocket (requires wscat)
wscat -c ws://localhost:8080/ws
```

## 📈 Performance

### Typical Resource Usage

| Service | CPU         | RAM    | Notes                  |
| ------- | ----------- | ------ | ---------------------- |
| Chrome  | 2-3 cores   | 2-4 GB | Variable based on load |
| Scraper | 1 core      | 300 MB | Lightweight            |
| Backend | 1-2 cores   | 1-2 GB | JVM heap               |
| Web UI  | 0.25 core   | 128 MB | Nginx static           |
| Kafka   | 1-3 cores   | 2-4 GB | Message broker         |
| MongoDB | 0.5-2 cores | 1-4 GB | Database               |

### Optimization Tips

1. **Chrome**: Adjust `CHROME_MAX_SESSIONS` based on load
2. **Scraper**: Tune `MAX_TABS` and `MAX_PARALLEL_REQUESTS`
3. **Backend**: Configure JVM heap with `JAVA_OPTS`
4. **Kafka**: Adjust partitions and retention
5. **MongoDB**: Index frequently queried fields

## 🔐 Security

### Production Checklist

- [ ] Change ALL default passwords in `.env`
- [ ] Set `CHROME_TOKEN` for Chrome authentication
- [ ] Disable mongo-express in production
- [ ] Use HTTPS with reverse proxy (Traefik/Nginx)
- [ ] Configure firewall rules
- [ ] Set up regular backups
- [ ] Enable MongoDB authentication
- [ ] Use secrets management (Docker secrets, Vault)
- [ ] Configure log rotation
- [ ] Set up monitoring and alerts

See [DEPLOYMENT.md](DEPLOYMENT.md#security) for detailed security guide.

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is part of the Epitech T-DAT-901 curriculum.

## 👥 Authors

**Epitech T-DAT-901 Team**

## 🙏 Acknowledgments

- Stanford NLP Group for CoreNLP
- Browserless Chrome team
- Spring Boot community
- Rust community
- React and TypeScript communities

## 📞 Support

For issues and questions:

1. Check the documentation in each component's README
2. Review [DEPLOYMENT.md](DEPLOYMENT.md) for deployment issues
3. Check [ARCHITECTURE.md](ARCHITECTURE.md) for system understanding
4. Run diagnostic scripts (`scripts/test-chrome-setup.sh/ps1`)

---

**Project Status**: Production Ready ✅  
**Version**: 2.0.0 (Remote Chrome Architecture)  
**Last Updated**: November 4, 2025

Made with ❤️ by Epitech T-DAT-901 Team
