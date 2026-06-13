# JunctionOptima

JunctionOptima is an enterprise-grade digital twin platform for railway junction management. It provides simulation-driven decision support for controllers, generating ranked, explainable dispatch recommendations within 30 seconds of a disruption.

## Architecture

This project is structured as a modern monorepo separating the React-based frontend application from the FastAPI-based backend simulation and optimization engine.

```
JunctionOptima/
├── backend/                  # Python FastAPI Backend
│   ├── app/
│   │   ├── api/              # RESTful API routes
│   │   ├── core/             # Core configurations
│   │   ├── db/               # Database connections and ORM models
│   │   ├── schemas/          # Pydantic validation schemas
│   │   ├── services/         # Business logic (Simulation, Optimization)
│   │   └── main.py           # Application entrypoint
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                 # React + Vite Frontend
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Utility functions
│   │   ├── App.tsx           # Main application layout
│   │   └── main.tsx          # Application entrypoint
│   ├── Dockerfile
│   └── package.json
├── documentation/            # Technical specifications and guides
├── docker-compose.yml        # Local infrastructure orchestration
└── Makefile                  # Centralized development commands
```

## Prerequisites

- Node.js (v18+)
- Python (v3.11+)
- PostgreSQL (v15+)
- Docker & Docker Compose (optional, for full-stack deployment)

## Getting Started

The easiest way to orchestrate the application locally is via the provided `Makefile`.

### 1. Install Dependencies

Install both frontend and backend dependencies:
```bash
make install
```

### 2. Run the Application

Start both the backend and frontend development servers concurrently:
```bash
make dev
```
- Frontend will be available at: `http://localhost:5173`
- Backend API will be available at: `http://localhost:8000`
- Interactive API Docs at: `http://localhost:8000/docs`

## Docker Deployment

To spin up the entire stack (Database, Backend, Frontend) via Docker Compose:

```bash
docker-compose up --build
```

## Documentation

Full architectural decisions, data models, and the CTO Master Guide are located in the `documentation/` directory.
