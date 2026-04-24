# ☕ CryptoViz Backend# Guide de démarrage

Spring Boot backend service for real-time crypto news sentiment analysis. Consumes articles from Kafka, performs NLP analysis, and provides REST API + WebSocket for live updates.## 1. Prérequis

## 🎯 Features- **Java 21** (la version exacte est indiquée dans `.sdkmanrc`)

- **Maven**

- **Kafka Consumer**: Real-time article consumption from Kafka topics- **IntelliJ IDEA Ultimate** (licence gratuite pour étudiants/enseignants)

- **NLP Analysis**: Stanford CoreNLP sentiment analysis

- **MongoDB Storage**: Persistent storage of articles and analyses## 2. Installation de SDKMAN!

- **REST API**: Comprehensive API for article queries and analytics

- **WebSocket**: STOMP WebSocket for real-time updates```sh

- **Swagger Documentation**: Interactive API documentationcurl -s "https://get.sdkman.io" | bash

- **Spring Boot 3**: Modern Spring framework with reactive capabilitiessource "$HOME/.sdkman/bin/sdkman-init.sh"

```

## 🏗️ Architecture

## 3. Installation de Java 21 avec SDKMAN!

```

┌──────────────┐Utiliser la version indiquée dans `.sdkmanrc`:

│ Kafka │

│ (Articles) │```sh

└──────┬───────┘sdk env install

       │ Consume```

       ▼### ou

┌──────────────────────────────┐```sh

│ Spring Boot Backend │sdk install java "version"

│ │```

│ ┌────────────────────────┐ │

│ │ Kafka Consumer │ │## 4. Activation de l'environnement SDKMAN!

│ └───────────┬────────────┘ │

│ │ │```sh

│ ▼ │sdk env

│ ┌────────────────────────┐ │```

│ │ NLP Processor │ │### ou

│ │ (Stanford CoreNLP) │ │```sh

│ └───────────┬────────────┘ │sdk use java "version"

│ │ │```

│ ▼ │

│ ┌────────────────────────┐ │## 5. Installation de Maven

│ │ MongoDB Repository │ │

│ └───────────┬────────────┘ │```sh

│ │ │sdk install maven

│ ▼ │```

│ ┌────────────────────────┐ │

│ │ WebSocket Publisher │ │## 6. Compilation du projet

│ └────────────────────────┘ │

└───────────┬──────────────────┘```sh

            │mvn clean install

            ├──► REST API (8080)```

            └──► WebSocket (/ws)

````## 7. Configuration d'IntelliJ IDEA

- Ouvrir IntelliJ IDEA Ultimate.

## 🚀 Quick Start- Cliquer sur "Current File" et "Edit configuration".

- Ajouter une nouvelle configuration "Spring boot".

### With Docker (Recommended)- Sélectionner la classe principale `com.epitech.cryptoviz_backend.CryptovizBackendApplication`.

- Selectionner votre version de Java lié avec SDKMAN!.

```bash- Activer le profil `local`

# Start all services- Appliquer et OK.

docker compose up -d

## 8. Exécution de l'application

# View logs- Cliquer sur le bouton "Run" dans IntelliJ IDEA.

docker logs -f backend- L'application devrait démarrer et être accessible à l'adresse `http://localhost:8080`.



# Access API# Happy coding!
curl http://localhost:8080/api/articles

# Access Swagger
open http://localhost:8080/swagger-ui/index.html
````

### Local Development

#### Prerequisites

- **Java 21** (exact version in `.sdkmanrc`)
- **Maven 3.9+**
- **SDKMAN!** (recommended)
- **MongoDB** (running)
- **Kafka** (running)

#### Setup with SDKMAN!

```bash
# Install SDKMAN!
curl -s "https://get.sdkman.io" | bash
source "$HOME/.sdkman/bin/sdkman-init.sh"

# Install Java 21 (from .sdkmanrc)
sdk env install

# Activate environment
sdk env

# Install Maven
sdk install maven
```

#### Build & Run

```bash
# Build
mvn clean install

# Run with local profile
mvn spring-boot:run -Dspring-boot.run.profiles=local

# Or run directly
java -jar target/cryptoviz-backend-0.0.1-SNAPSHOT.jar --spring.profiles.active=local
```

## ⚙️ Configuration

### Application Profiles

| Profile | Description             | Use Case                        |
| ------- | ----------------------- | ------------------------------- |
| `local` | Local development       | Development with local services |
| `dev`   | Development environment | Docker compose development      |
| `prod`  | Production              | Production deployment           |

### Environment Variables

| Variable                         | Default             | Description            |
| -------------------------------- | ------------------- | ---------------------- |
| `SPRING_PROFILES_ACTIVE`         | `dev`               | Active Spring profile  |
| `SPRING_DATA_MONGODB_URI`        | -                   | MongoDB connection URI |
| `SPRING_DATA_MONGODB_DATABASE`   | `cryptoviz`         | MongoDB database name  |
| `SPRING_KAFKA_BOOTSTRAP_SERVERS` | `localhost:9092`    | Kafka brokers          |
| `SPRING_KAFKA_CONSUMER_GROUP_ID` | `cryptoviz-backend` | Kafka consumer group   |
| `KAFKA_TOPIC_ARTICLE`            | `article`           | Kafka article topic    |
| `SERVER_PORT`                    | `8080`              | Server port            |

### IntelliJ IDEA Configuration

1. Open **IntelliJ IDEA Ultimate**
2. Click **"Current File"** → **"Edit Configurations"**
3. Click **"+"** → **"Spring Boot"**
4. Configure:
   - **Main class**: `com.epitech.cryptoviz_backend.CryptovizBackendApplication`
   - **JRE**: Java 21 (from SDKMAN!)
   - **Active profiles**: `local`
5. Click **Apply** → **OK**
6. Run with the green play button

## 📦 Project Structure

```
cryptoviz-backend/
├── src/
│   ├── main/
│   │   ├── java/com/epitech/cryptoviz_backend/
│   │   │   ├── CryptovizBackendApplication.java  # Main class
│   │   │   ├── config/
│   │   │   │   ├── KafkaConfig.java          # Kafka configuration
│   │   │   │   ├── MongoConfig.java          # MongoDB configuration
│   │   │   │   └── WebSocketConfig.java      # WebSocket configuration
│   │   │   ├── controller/
│   │   │   │   ├── ArticleController.java    # REST endpoints
│   │   │   │   └── AnalyticsController.java  # Analytics endpoints
│   │   │   ├── model/
│   │   │   │   ├── Article.java              # Article entity
│   │   │   │   ├── Analysis.java             # Analysis entity
│   │   │   │   └── Sentiment.java            # Sentiment enum
│   │   │   ├── repository/
│   │   │   │   ├── ArticleRepository.java    # Article data access
│   │   │   │   └── AnalysisRepository.java   # Analysis data access
│   │   │   ├── service/
│   │   │   │   ├── KafkaConsumerService.java # Kafka consumer
│   │   │   │   ├── ArticleService.java       # Business logic
│   │   │   │   ├── AnalysisService.java      # Analysis logic
│   │   │   │   └── process/
│   │   │   │       └── stubs/
│   │   │   │           └── standford/
│   │   │   │               └── StanfordSentimentAnalyzer.java
│   │   │   └── websocket/
│   │   │       └── WebSocketPublisher.java   # WebSocket messages
│   │   └── resources/
│   │       ├── application.yml               # Main config
│   │       ├── application-local.yml         # Local profile
│   │       ├── application-dev.yml           # Dev profile
│   │       └── application-prod.yml          # Prod profile
│   └── test/
│       └── java/                             # Unit tests
├── pom.xml                                   # Maven dependencies
├── Dockerfile                                # Docker image
└── README.md
```

## 🔌 API Endpoints

### Articles

| Method | Endpoint                     | Description            |
| ------ | ---------------------------- | ---------------------- |
| `GET`  | `/api/articles`              | Get paginated articles |
| `GET`  | `/api/articles/{id}`         | Get article by ID      |
| `GET`  | `/api/articles/search`       | Search articles        |
| `GET`  | `/api/articles/by-sentiment` | Filter by sentiment    |
| `GET`  | `/api/articles/by-risk`      | Filter by risk level   |
| `GET`  | `/api/articles/recent`       | Get recent articles    |

### Analytics

| Method | Endpoint                           | Description               |
| ------ | ---------------------------------- | ------------------------- |
| `GET`  | `/api/analytics/overview`          | Get global statistics     |
| `GET`  | `/api/analytics/trends`            | Get sentiment trends      |
| `GET`  | `/api/analytics/top-cryptos`       | Get top mentioned cryptos |
| `GET`  | `/api/analytics/risk-distribution` | Get risk distribution     |

### WebSocket

| Endpoint                  | Description                    |
| ------------------------- | ------------------------------ |
| `/ws`                     | WebSocket connection endpoint  |
| `/topic/articles/new`     | Subscribe to new articles      |
| `/topic/articles/updates` | Subscribe to article updates   |
| `/topic/metrics`          | Subscribe to real-time metrics |

## 📡 WebSocket Usage

### JavaScript/TypeScript

```typescript
import { Client } from '@stomp/stompjs';

const client = new Client({
  brokerURL: 'ws://localhost:8080/ws',
  onConnect: () => {
    // Subscribe to new articles
    client.subscribe('/topic/articles/new', (message) => {
      const article = JSON.parse(message.body);
      console.log('New article:', article);
    });

    // Subscribe to metrics
    client.subscribe('/topic/metrics', (message) => {
      const metrics = JSON.parse(message.body);
      console.log('Metrics:', metrics);
    });
  },
});

client.activate();
```

## 🐳 Docker

### Build Image

```bash
docker build -f cryptoviz-backend/Dockerfile -t cryptoviz-backend .
```

### Run Container

```bash
docker run -d \
  --name backend \
  -p 8080:8080 \
  -e SPRING_PROFILES_ACTIVE=prod \
  -e SPRING_DATA_MONGODB_URI=mongodb://root:pass@database:27017/cryptoviz \
  -e SPRING_KAFKA_BOOTSTRAP_SERVERS=kafka:29092 \
  cryptoviz-backend
```

## 📊 Monitoring

### Health Check

```bash
# Application health
curl http://localhost:8080/actuator/health

# Readiness probe
curl http://localhost:8080/actuator/health/readiness

# Liveness probe
curl http://localhost:8080/actuator/health/liveness
```

### Metrics

```bash
# Prometheus metrics
curl http://localhost:8080/actuator/prometheus

# JVM metrics
curl http://localhost:8080/actuator/metrics
```

### Logs

```bash
# Follow logs
docker logs -f backend

# Errors only
docker logs backend 2>&1 | grep ERROR

# Kafka consumer logs
docker logs backend 2>&1 | grep "Kafka"
```

## 🧪 Testing

### Run Tests

```bash
# All tests
mvn test

# Specific test
mvn test -Dtest=ArticleServiceTest

# Integration tests
mvn verify
```

### API Testing with curl

```bash
# Get articles
curl http://localhost:8080/api/articles

# Search articles
curl "http://localhost:8080/api/articles/search?query=bitcoin"

# Get analytics
curl http://localhost:8080/api/analytics/overview
```

## 🔍 Troubleshooting

### Kafka Connection Issues

```bash
# Check Kafka is running
docker ps | grep kafka

# Test connection
docker exec backend curl -f http://kafka:9092

# Check consumer group
docker exec kafka kafka-consumer-groups.sh \
  --bootstrap-server localhost:9092 \
  --group cryptoviz-backend \
  --describe
```

### MongoDB Connection Issues

```bash
# Check MongoDB is running
docker ps | grep database

# Test connection
docker exec backend mongosh mongodb://root:pass@database:27017/cryptoviz

# Check collections
docker exec database mongosh -u root -p pass cryptoviz --eval "db.getCollectionNames()"
```

### Port Already in Use

```bash
# Find process using port 8080
lsof -i :8080  # Mac/Linux
netstat -ano | findstr :8080  # Windows

# Change port
SERVER_PORT=8081 mvn spring-boot:run
```

## 📚 Additional Documentation

- [Swagger UI](http://localhost:8080/swagger-ui/index.html) - Interactive API docs
- [WebSocket Docs](http://localhost:8080/ws-docs/index.html) - WebSocket documentation
- [../DEPLOYMENT.md](../DEPLOYMENT.md) - Production deployment guide
- [../ARCHITECTURE.md](../ARCHITECTURE.md) - System architecture overview

## 🛠️ Built With

- [Spring Boot 3](https://spring.io/projects/spring-boot) - Application framework
- [Spring Kafka](https://spring.io/projects/spring-kafka) - Kafka integration
- [Spring Data MongoDB](https://spring.io/projects/spring-data-mongodb) - MongoDB integration
- [Spring WebSocket](https://docs.spring.io/spring-framework/reference/web/websocket.html) - WebSocket support
- [Stanford CoreNLP](https://stanfordnlp.github.io/CoreNLP/) - NLP analysis
- [Swagger/OpenAPI](https://swagger.io/) - API documentation
- [Lombok](https://projectlombok.org/) - Boilerplate reduction

## 📄 License

This project is part of the CryptoViz platform.

## 👥 Authors

Epitech T-DAT-901 Team

---

**Status**: Production Ready ✅  
**Version**: 1.0.0  
**Last Updated**: November 4, 2025
# Test
