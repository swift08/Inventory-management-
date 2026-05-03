from supabase import Client, create_client

from app.config import settings
from app.schemas import SaleLineItem


class SupabaseService:
    def __init__(self) -> None:
        self.client: Client = create_client(settings.supabase_url, settings.supabase_service_role_key)

    def create_sale(self, items: list[SaleLineItem]) -> str:
        payload = [{"product_id": item.product_id, "quantity": item.quantity} for item in items]
        response = self.client.rpc("create_sale", {"items": payload}).execute()
        if not response.data:
            raise RuntimeError("create_sale returned empty response")
        return str(response.data)


supabase_service = SupabaseService()
