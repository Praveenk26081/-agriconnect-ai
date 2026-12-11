import uuid
from datetime import datetime, timedelta, timezone
from typing import Dict, Optional, Set
import bcrypt
import jwt
from jwt.exceptions import InvalidTokenError
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from app.core.config import settings
from app.core.exceptions import AuthError, PermissionDeniedError

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login",
    auto_error=True,
)

# Server-side token revocation tracking (use Redis / DB table in multi-worker deployments)
REVOKED_JTIS: Set[str] = set()
USER_TOKEN_VERSION: Dict[str, int] = {}


def hash_password(plain_password: str) -> str:
    """Hash a plaintext password using bcrypt."""
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(plain_password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plaintext password against a stored bcrypt hash."""
    if not hashed_password:
        return False
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))


def get_user_token_version(user_id: str) -> int:
    return USER_TOKEN_VERSION.get(user_id, 1)


def revoke_token(jti: str) -> None:
    if jti:
        REVOKED_JTIS.add(jti)


def revoke_all_user_tokens(user_id: str) -> int:
    new_version = get_user_token_version(user_id) + 1
    USER_TOKEN_VERSION[user_id] = new_version
    return new_version


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Issue a signed short-lived JWT with jti, iss, aud, and token version."""
    now = datetime.now(timezone.utc)
    expire = now + (expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES))
    user_id = str(data.get("sub", ""))
    to_encode = {
        **data,
        "jti": str(uuid.uuid4()),
        "iss": settings.JWT_ISSUER,
        "aud": settings.JWT_AUDIENCE,
        "iat": int(now.timestamp()),
        "exp": int(expire.timestamp()),
        "ver": get_user_token_version(user_id),
    }
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_and_verify_token(token: str) -> dict:
    """Validate JWT signature, claims, and revocation state; fail closed on any error."""
    if not token:
        raise AuthError("Authentication token is required")
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
            audience=settings.JWT_AUDIENCE,
            issuer=settings.JWT_ISSUER,
            options={"require": ["sub", "exp", "jti", "iss", "aud"]},
        )
    except InvalidTokenError:
        raise AuthError("Could not validate credentials token")

    user_id = payload.get("sub")
    jti = payload.get("jti")
    token_ver = payload.get("ver", 1)

    if not user_id or not jti:
        raise AuthError("Token payload missing required claims")
    if jti in REVOKED_JTIS:
        raise AuthError("Token has been revoked")
    if token_ver < get_user_token_version(str(user_id)):
        raise AuthError("Session invalidated; please log in again")

    return {
        "id": str(user_id),
        "email": payload.get("email"),
        "role": payload.get("role", "farmer"),
        "jti": jti,
        "raw_token": token,
    }


def get_current_user(token: str = Depends(oauth2_scheme)) -> dict:
    """Strict fail-closed authentication dependency (no demo-user fallback)."""
    return decode_and_verify_token(token)


def require_role(allowed_roles: list[str]):
    def role_checker(current_user: dict = Depends(get_current_user)):
        if current_user.get("role") not in allowed_roles:
            raise PermissionDeniedError(f"Access restricted to roles: {allowed_roles}")
        return current_user

    return role_checker
