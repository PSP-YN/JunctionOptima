# Junction Optima API Server

This is the FastAPI backend for the Junction Optima project. It provides a RESTful API for managing railway junction data stored in a PostgreSQL database.

## Prerequisites

- **Python**: 3.14+ (recommended)
- **PostgreSQL**: 14+
- **Virtual Environment**: Recommended

## Setup Instructions

1. **Navigate to this directory**:
   ```bash
   cd server
   ```

2. **Initialize Virtual Environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment Configuration**:
   Create or edit the `.env` file in this directory:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost/junction_optima
   ```

5. **Initialize Database**:
   Ensure PostgreSQL is running and create the database if you haven't already:
   ```bash
   psql -U postgres -c "CREATE DATABASE junction_optima;"
   ```

## Running the Server

### Development Mode (with Auto-reload)
```bash
uvicorn main:app --reload
```

### Production/Standard Mode
```bash
python main.py
```

The server will start at `http://localhost:8000`.

## AI Features

The server includes a Generative AI feature located in `server/features/gen_ai.py`. It supports both Google's Gemini and local Ollama models.

### AI Configuration

You can configure the AI provider in your `.env` file:

- **AI_PROVIDER**: `google-gen-ai` or `ollama`.
- **GOOGLE_API_KEY**: Your Google AI Studio API key.
- **GOOGLE_MODEL**: Default is `gemini-3.1-flash-lite`.
- **OLLAMA_BASE_URL**: Default is `http://localhost:11434`.
- **OLLAMA_MODEL**: Default is `gemma4`.

### Usage in Code

```python
from features.gen_ai import generate_content

response = await generate_content("Your prompt here")
```

## API Documentation

Once the server is running, you can explore and test the API using:
- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

## Core Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/junctions/` | List all junctions |
| POST | `/junctions/` | Create a new junction |
| GET | `/junctions/{id}` | Get junction details |
| PUT | `/junctions/{id}` | Update junction data |
| DELETE | `/junctions/{id}` | Delete a junction |
