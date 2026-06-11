# Junction Optima

Junction Optima is a railway junction management and optimization system. It features a modern React-based dashboard for visualization and a FastAPI backend with PostgreSQL for data persistence.

## Project Structure

- `dashboard/`: Frontend React application built with Vite, TailwindCSS, and XYFlow.
- `server/`: Backend FastAPI application with SQLAlchemy and PostgreSQL.
- `docs/`: Project documentation and example data.

## Prerequisites

- **Node.js**: (v18 or higher)
- **Python**: (v3.14 or higher recommended)
- **PostgreSQL**: (v14 or higher)
- **Package Managers**: `pnpm` (for frontend) and `pip` (for backend)

---

## Backend Setup (server/)

1. **Navigate to the server directory**:
   ```bash
   cd server
   ```

2. **Create a virtual environment** (optional but recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Database Setup**:
   - Ensure PostgreSQL is running.
   - Create the database:
     ```bash
     psql -U postgres -c "CREATE DATABASE junction_optima;"
     ```
   - Configure the connection string in `server/.env`:
     ```env
     DATABASE_URL=postgresql://postgres:your_password@localhost/junction_optima
     ```

5. **Run the server**:
   ```bash
   uvicorn main:app --reload
   ```
   The API will be available at `http://localhost:8000`. You can access the interactive documentation at `http://localhost:8000/docs`.

---

## Frontend Setup (dashboard/)

1. **Navigate to the dashboard directory**:
   ```bash
   cd dashboard
   ```

2. **Install dependencies**:
   ```bash
   pnpm install
   ```

3. **Run the development server**:
   ```bash
   pnpm dev
   ```
   The dashboard will be available at `http://localhost:5173`.

---

## API Endpoints (CRUD)

- `GET /junctions/`: List all junctions.
- `POST /junctions/`: Create a new junction from JSON.
- `GET /junctions/{junction_id}`: Get details for a specific junction.
- `PUT /junctions/{junction_id}`: Update junction data.
- `DELETE /junctions/{junction_id}`: Delete a junction.
