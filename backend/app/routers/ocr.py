from fastapi import APIRouter, HTTPException

from app.schemas import OCRHookRequest, OCRHookResponse
from app.services.supabase_service import supabase_service


router = APIRouter(prefix="/ocr", tags=["ocr"])


@router.post("/upload-invoice-hook", response_model=OCRHookResponse)
def upload_invoice_hook(request: OCRHookRequest) -> OCRHookResponse:
    # Phase 3 hook: expects normalized line items OR raw payload.
    # If items are already supplied, it executes the same atomic sale path.
    if request.items:
        try:
            invoice_id = supabase_service.create_sale(request.items)
            return OCRHookResponse(accepted=True, invoice_id=invoice_id, message="OCR payload processed")
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    return OCRHookResponse(
        accepted=False,
        invoice_id=None,
        message="No normalized items found. Wire your OCR parser to map extracted lines into `items`.",
    )
