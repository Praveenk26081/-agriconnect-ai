from typing import Optional
from supabase import Client, create_client
from app.core.config import settings


def get_supabase_user_client(user_jwt: Optional[str] = None) -> Optional[Client]:
    """
    Create a request-scoped Supabase client using the anon key and the
    caller's JWT so PostgreSQL Row Level Security (RLS) remains enforced.
    """
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        return None
    client = create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
    if user_jwt:
        client.postgrest.auth(user_jwt)
    return client
