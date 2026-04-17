# Secure IntelliVote

A tamper-proof remote voting platform utilizing AES-256 for ballot encryption, SHA-256 for blockchain-like hash-chain integrity, and an ML Isolation Forest for real-time anomaly detection against bot attacks.

## Prerequisites
- Python 3.10+
- Node.js 18+

## Setup Backend
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Virtual Environment (Windows):
   ```bash
   python -m venv venv
   .\venv\Scripts\activate
   ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI server (it will automatically build the SQLite DB at `sql_app.db`):
   ```bash
   uvicorn main:app --reload
   ```
   The backend API will be running on [http://127.0.0.1:8000](http://127.0.0.1:8000). You can view the automated Swagger UI at `http://127.0.0.1:8000/docs`.

## Setup Frontend
1. Open a **new** terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   The frontend UI will be available at [http://localhost:5173](http://localhost:5173).

## Testing the Flow
1. **Register the First User**: Go to http://localhost:5173/login and click "Register". The first user created automatically becomes the **Admin**.
2. **Register a Standard User**: Register a second account.
3. **Admin Dashboard**: Log in as the first user to view the Operations Center, tally, and security monitoring.
4. **Voting**: Log in as the second user. You will be redirected to the Official Ballot. Cast your encrypted vote.
