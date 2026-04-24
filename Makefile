# CryptoViz Makefile
# Convenience commands for development and production

.PHONY: help dev prod stop restart clean logs health test build

# Default target
help:
	@echo "=== CryptoViz Project Commands ==="
	@echo ""
	@echo "Development:"
	@echo "  make dev          - Start development environment"
	@echo "  make dev-build    - Build and start development"
	@echo "  make stop         - Stop all containers"
	@echo "  make restart      - Restart all containers"
	@echo "  make logs         - Follow all container logs"
	@echo "  make logs-chrome  - Follow Chrome logs only"
	@echo "  make logs-scraper - Follow Scraper logs only"
	@echo ""
	@echo "Production:"
	@echo "  make prod         - Start production environment"
	@echo "  make prod-build   - Build and start production"
	@echo "  make prod-stop    - Stop production containers"
	@echo "  make prod-logs    - Follow production logs"
	@echo ""
	@echo "Testing:"
	@echo "  make test         - Run Chrome setup test"
	@echo "  make test-all     - Run all tests (Rust, Java, Node)"
	@echo "  make health       - Check all container health"
	@echo ""
	@echo "Maintenance:"
	@echo "  make clean        - Remove all containers and volumes"
	@echo "  make clean-kafka  - Clean Kafka data"
	@echo "  make clean-mongo  - Clean MongoDB data"
	@echo "  make clean-build  - Remove build artifacts"
	@echo ""
	@echo "Build:"
	@echo "  make build-scraper  - Build scraper only"
	@echo "  make build-backend  - Build backend only"
	@echo "  make build-frontend - Build frontend only"
	@echo ""

# ===== Development =====

dev:
	@echo "🚀 Starting development environment..."
	docker compose up -d
	@echo "✅ Development started!"
	@echo "   Chrome:  http://localhost:3000"
	@echo "   Backend: http://localhost:8080"
	@echo "   Frontend: http://localhost:5173"
	@echo "   Conduktor: http://localhost:8085"
	@echo "   Mongo Express: http://localhost:8081"

dev-build:
	@echo "🔨 Building and starting development..."
	docker compose up -d --build
	@echo "✅ Development built and started!"

stop:
	@echo "⏸️  Stopping containers..."
	docker compose down
	@echo "✅ Containers stopped"

restart:
	@echo "🔄 Restarting containers..."
	docker compose restart
	@echo "✅ Containers restarted"

# ===== Production =====

prod:
	@echo "🚀 Starting production environment..."
	@echo "⚠️  Make sure .env.prod is configured!"
	docker compose -f compose.prod.yml up -d
	@echo "✅ Production started!"
	@echo "   Chrome:  http://localhost:3000"
	@echo "   Backend: http://localhost:8080"
	@echo "   Frontend: http://localhost:80"

prod-build:
	@echo "🔨 Building and starting production..."
	docker compose -f compose.prod.yml up -d --build
	@echo "✅ Production built and started!"

prod-stop:
	@echo "⏸️  Stopping production containers..."
	docker compose -f compose.prod.yml down
	@echo "✅ Production stopped"

prod-logs:
	@echo "📋 Following production logs..."
	docker compose -f compose.prod.yml logs -f

# ===== Logs =====

logs:
	@echo "📋 Following all container logs..."
	docker compose logs -f

logs-chrome:
	@echo "📋 Following Chrome logs..."
	docker logs -f chrome

logs-scraper:
	@echo "📋 Following Scraper logs..."
	docker logs -f scraper

logs-backend:
	@echo "📋 Following Backend logs..."
	docker logs -f backend

# ===== Testing =====

test:
	@echo "🧪 Testing Chrome setup..."
	@if command -v pwsh > /dev/null; then \
		pwsh -File scripts/test-chrome-setup.ps1; \
	elif command -v powershell > /dev/null; then \
		powershell -File scripts/test-chrome-setup.ps1; \
	else \
		bash scripts/test-chrome-setup.sh; \
	fi

test-all:
	@echo "🧪 Running all tests..."
	@echo "\n--- Scraper Tests ---"
	cd scraper && cargo test
	@echo "\n--- Backend Tests ---"
	cd cryptoviz-backend && ./mvnw test
	@echo "\n--- Frontend Tests ---"
	cd web-ui && npm test
	@echo "✅ All tests completed!"

health:
	@echo "🏥 Checking container health..."
	@echo "\n=== Running Containers ==="
	@docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
	@echo "\n=== Chrome Health ==="
	@curl -s http://localhost:3000/health || echo "❌ Chrome not accessible"
	@echo "\n=== Backend Health ==="
	@curl -s http://localhost:8080/actuator/health || echo "❌ Backend not accessible"
	@echo "\n=== Container Stats ==="
	@docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}"

# ===== Maintenance =====

clean:
	@echo "🧹 Cleaning all containers and volumes..."
	@read -p "This will remove ALL data. Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker compose down -v; \
		docker compose -f compose.prod.yml down -v; \
		echo "✅ All data cleaned"; \
	else \
		echo "❌ Cancelled"; \
	fi

clean-kafka:
	@echo "🧹 Cleaning Kafka data..."
	bash scripts/clean_data.sh 1000

clean-mongo:
	@echo "🧹 Cleaning MongoDB data..."
	docker exec -it database mongosh --eval "db.articles.deleteMany({})" cryptoviz

clean-build:
	@echo "🧹 Cleaning build artifacts..."
	cd scraper && cargo clean
	cd cryptoviz-backend && ./mvnw clean
	cd web-ui && rm -rf dist node_modules/.vite
	@echo "✅ Build artifacts cleaned"

# ===== Build =====

build-scraper:
	@echo "🔨 Building Scraper..."
	docker compose build scraper
	@echo "✅ Scraper built"

build-backend:
	@echo "🔨 Building Backend..."
	docker compose build backend
	@echo "✅ Backend built"

build-frontend:
	@echo "🔨 Building Frontend..."
	docker compose build frontend
	@echo "✅ Frontend built"

# ===== Docker Management =====

ps:
	@echo "📦 Container status:"
	docker compose ps

stats:
	@echo "📊 Container resource usage:"
	docker stats --no-stream

prune:
	@echo "🧹 Pruning unused Docker resources..."
	docker system prune -f
	@echo "✅ Docker pruned"

# ===== Quick Actions =====

chrome-restart:
	@echo "🔄 Restarting Chrome..."
	docker restart chrome
	@echo "✅ Chrome restarted"

scraper-restart:
	@echo "🔄 Restarting Scraper..."
	docker restart scraper
	@echo "✅ Scraper restarted"

db-shell:
	@echo "🐚 Opening MongoDB shell..."
	docker exec -it database mongosh -u root -p changeme cryptoviz

kafka-topics:
	@echo "📋 Kafka topics:"
	docker exec -it kafka kafka-topics --bootstrap-server localhost:9092 --list

kafka-consume:
	@echo "📨 Consuming Kafka messages (Ctrl+C to stop)..."
	docker exec -it kafka kafka-console-consumer --bootstrap-server localhost:9092 --topic article --from-beginning

# ===== Setup =====

setup:
	@echo "⚙️  Initial setup..."
	@echo "1. Creating .env files..."
	@if [ ! -f .env ]; then cp .env.example .env; echo "   ✅ .env created"; fi
	@if [ ! -f .env.prod ]; then cp .env.prod.example .env.prod 2>/dev/null || echo "   ⚠️  .env.prod template not found"; fi
	@echo "2. Creating scripts directory..."
	@mkdir -p scripts
	@echo "3. Pulling Docker images..."
	docker compose pull
	@echo "✅ Setup complete!"
	@echo ""
	@echo "Next steps:"
	@echo "  1. Configure .env with your settings"
	@echo "  2. Run: make dev"
	@echo "  3. Run: make test"

# ===== Info =====

info:
	@echo "=== CryptoViz Project Information ==="
	@echo ""
	@echo "📁 Project Structure:"
	@echo "  scraper/          - Rust scraper (7 news sources)"
	@echo "  cryptoviz-backend - Spring Boot API + NLP"
	@echo "  web-ui/           - React frontend"
	@echo "  scripts/          - Utility scripts"
	@echo ""
	@echo "🐳 Docker Services:"
	@echo "  chrome           - Browserless Chrome (remote)"
	@echo "  scraper          - News scraper"
	@echo "  kafka            - Message broker"
	@echo "  database         - MongoDB"
	@echo "  backend          - Java API"
	@echo "  frontend         - React UI"
	@echo ""
	@echo "🔗 Documentation:"
	@echo "  README.md          - Main documentation"
	@echo "  ARCHITECTURE.md    - System architecture"
	@echo "  DEPLOYMENT.md      - Production deployment"
	@echo "  scraper/README.md  - Scraper details"
	@echo ""
	@echo "💡 Common workflows:"
	@echo "  Development: make dev -> make logs"
	@echo "  Testing:     make test -> make health"
	@echo "  Production:  make prod -> make prod-logs"
