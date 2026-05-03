# Backend (Phase 1 scaffold)

FastAPI service that fronts Supabase RPC for sales and invoice ingestion.

## Run locally

1. Create/activate a Python virtual environment.
2. Install dependencies:
   - `pip install -r backend/requirements.txt`
3. Ensure environment variables are available (from project `.env` or shell):
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - optional: `CORS_ORIGINS` (defaults to `http://localhost:5173`)
4. Start server:
   - `uvicorn app.main:app --reload --app-dir backend`

## Endpoints

- `GET /health`
- `POST /invoices`
- `POST /invoices/upload-invoice`
- `POST /ocr/upload-invoice-hook` (Phase 3 hook placeholder)
