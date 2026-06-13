.PHONY: install build-frontend run-backend test clean

# Backend commands
install-backend:
	cd backend && python3 -m venv venv && ./venv/bin/pip install -r requirements.txt

run-backend:
	cd backend && ./venv/bin/uvicorn app.main:app --reload

# Frontend commands
install-frontend:
	cd frontend && npm install

build-frontend:
	cd frontend && npm run build

run-frontend:
	cd frontend && npm run dev

# Full stack commands
install: install-backend install-frontend

dev:
	@echo "Starting full stack... (Requires separate terminals or 'make -j2 run-backend run-frontend')"
	make -j2 run-backend run-frontend

clean:
	rm -rf backend/venv
	rm -rf frontend/node_modules
