from fastapi import APIRouter, HTTPException

from app.schemas import CreateSaleRequest, CreateSaleResponse
from app.services.supabase_service import supabase_service


router = APIRouter(prefix="/invoices", tags=["invoices"])


@router.post("", response_model=CreateSaleResponse)
def create_invoice_sale(request: CreateSaleRequest) -> CreateSaleResponse:
    try:
        invoice_id = supabase_service.create_sale(request.items)
        return CreateSaleResponse(invoice_id=invoice_id)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/upload-invoice", response_model=CreateSaleResponse)
def upload_invoice(request: CreateSaleRequest) -> CreateSaleResponse:
    # This endpoint intentionally mirrors /invoices for bulk JSON ingestion.
    return create_invoice_sale(request)
