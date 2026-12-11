import os
import time
from collections import defaultdict, deque
from typing import Deque, Dict
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Attach defensive HTTP security headers to every API response."""

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        response.headers["Cache-Control"] = "no-store"
        # Allow Swagger UI assets only on non-production docs paths
        if request.url.path in ("/docs", "/redoc"):
            response.headers["Content-Security-Policy"] = (
                "default-src 'self' https://cdn.jsdelivr.net; "
                "img-src 'self' data: https:; "
                "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; "
                "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; "
                "frame-ancestors 'none'"
            )
        else:
            response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        return response


class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    In-memory sliding-window rate limiter per client IP and route bucket.
    Tighter limits apply to authentication, PII lookup, AI inference, and uploads.
    """

    def __init__(self, app, default_limit: int | None = None, sensitive_limit: int = 15, window_seconds: int = 60):
        super().__init__(app)
        self.default_limit = default_limit if default_limit is not None else int(os.getenv("RATE_LIMIT_DEFAULT", "120"))
        self.sensitive_limit = sensitive_limit
        self.window_seconds = window_seconds
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    def _is_sensitive_path(self, path: str) -> bool:
        return any(
            segment in path
            for segment in ("/auth/", "/storage/upload", "/ai/", "/govt/pmkisan", "/admin/")
        )

    async def dispatch(self, request: Request, call_next):
        client_ip = request.client.host if request.client else "unknown"
        path = request.url.path
        is_sensitive = self._is_sensitive_path(path)
        limit = self.sensitive_limit if is_sensitive else self.default_limit
        bucket = f"{client_ip}:{'sensitive' if is_sensitive else 'general'}"

        now = time.monotonic()
        q = self._hits[bucket]
        cutoff = now - self.window_seconds
        while q and q[0] < cutoff:
            q.popleft()

        if len(q) >= limit:
            retry_after = max(1, int(self.window_seconds - (now - q[0])))
            return JSONResponse(
                status_code=429,
                content={"detail": "Rate limit exceeded. Please retry later."},
                headers={
                    "Retry-After": str(retry_after),
                    "X-RateLimit-Limit": str(limit),
                    "X-RateLimit-Remaining": "0",
                },
            )

        q.append(now)
        remaining = max(0, limit - len(q))
        response = await call_next(request)
        response.headers["X-RateLimit-Limit"] = str(limit)
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        return response
