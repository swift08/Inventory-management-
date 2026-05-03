from pydantic import BaseModel, Field


class SaleLineItem(BaseModel):
    product_id: str = Field(min_length=1)
    quantity: int = Field(gt=0)


class CreateSaleRequest(BaseModel):
    items: list[SaleLineItem] = Field(min_length=1)


class CreateSaleResponse(BaseModel):
    invoice_id: str


class OCRHookRequest(BaseModel):
    source: str = "unknown"
    items: list[SaleLineItem] | None = None
    payload: dict | None = None


class OCRHookResponse(BaseModel):
    accepted: bool
    invoice_id: str | None = None
    message: str
