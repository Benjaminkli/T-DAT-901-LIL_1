# 🎨 Architecture Chrome Distant - Vue d'Ensemble

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                     ARCHITECTURE CRYPTOVIZ v2.0                     ┃
┃                        (Chrome Distant)                             ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Port 80)                          │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │                    React + Vite + TanStack                  │    │
│  └────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────┬──────────────────────────────────┘
                                   │ HTTP
                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      BACKEND (Port 8080)                            │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │              Spring Boot + WebSocket + Kafka                │    │
│  └────────────────────────────────────────────────────────────┘    │
└────────┬────────────────────────────────────────────────┬───────────┘
         │                                                │
         │ Kafka                                          │ MongoDB
         ▼                                                ▼
┌─────────────────────┐                    ┌──────────────────────────┐
│   KAFKA (9092)      │                    │   MONGODB (27017)        │
│  ┌──────────────┐   │                    │  ┌────────────────────┐  │
│  │   Topics:    │   │                    │  │   Database:        │  │
│  │   - article  │   │◄───────┐           │  │   - cryptoviz      │  │
│  └──────────────┘   │        │           │  │   - hashes         │  │
└─────────────────────┘        │           │  └────────────────────┘  │
                               │           └──────────▲───────────────┘
                               │                      │
                               │                      │
                ┌──────────────┴──────────────┐       │
                │                             │       │
        ┌───────▼────────┐         ┌──────────▼───────▼────────┐
        │  SCRAPER       │         │    CHROME HEADLESS        │
        │  (Rust)        │         │    (Browserless)          │
        │                │         │                           │
        │  • 7 Scrapers  │         │  • MAX_SESSIONS: 15       │
        │  • Pool Tabs   │         │  • Healthcheck            │
        │  • Kafka Prod. │         │  • Metrics                │
        │  • Hash Check  │◄────────┤  • Port 3000              │
        │                │WebSocket│  • SHM: 2GB               │
        │                │         │                           │
        │  RAM: 300 MB   │         │  RAM: 2-4 GB              │
        │  CPU: 1 core   │         │  CPU: 2-3 cores           │
        └────────────────┘         └───────────────────────────┘
             │                              │
             │ Scrape                       │ HTTP Requests
             ▼                              ▼
    ┌────────────────────────────────────────────────────────┐
    │              CRYPTO NEWS WEBSITES                      │
    │  • CoinTelegraph  • BitcoinMagazine  • CoinDesk       │
    │  • Decrypt        • NewsBTC          • CryptoSlate    │
    │  • TheBlock                                           │
    └────────────────────────────────────────────────────────┘

┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                          FLUX DE DONNÉES                         ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

 1. Scraper demande tab à Chrome via WebSocket (ws://chrome:3000)
                              │
                              ▼
 2. Chrome crée un onglet et navigue vers le site
                              │
                              ▼
 3. Chrome retourne le HTML au Scraper
                              │
                              ▼
 4. Scraper extrait les données (titre, date, contenu, etc.)
                              │
                              ▼
 5. Calcul hash BLAKE3 pour déduplication
                              │
                              ├─► MongoDB (stocke hash)
                              │
                              └─► Kafka (publie article)
                              │
                              ▼
 6. Backend consomme Kafka et enrichit les données
                              │
                              ▼
 7. Frontend affiche en temps réel via WebSocket


┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                      CONFIGURATION RÉSEAU                      ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

Docker Network: bridge (172.20.0.0/16)

┌─────────────┬───────────────────────────────────────────────┐
│ Service     │ Ports & Endpoints                             │
├─────────────┼───────────────────────────────────────────────┤
│ Scraper     │ Internal only                                 │
│ Kafka       │ 9092:9092 → localhost:9092 (external)         │
│             │ 29092 → kafka:29092 (internal)                │
│ MongoDB     │ 27017:27017                                   │
│ Backend     │ 8080:8080 → HTTP API + WebSocket              │
│ Web         │ 80:80 → Frontend                              │
│ Conduktor   │ 8085:8080 → Kafka UI                          │
└─────────────┴───────────────────────────────────────────────┘
```
