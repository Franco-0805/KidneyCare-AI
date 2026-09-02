from datetime import datetime, timedelta, timezone
import hashlib
import os

import jwt
from pwdlib import PasswordHash
from dotenv import load_dotenv


load_dotenv()

password_hash = PasswordHash.recommended()

SECRET_KEY = os.getenv("JWT_SECRET_KEY")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60
PASSWORD_RESET_TOKEN_EXPIRE_MINUTES = 15


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    return password_hash.verify(
        plain_password,
        hashed_password
    )


def create_access_token(user_id: int) -> str:

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "exp": expire
    }

    token = jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return token


def create_password_reset_token(user_id: int, hashed_password: str) -> str:
    """创建短期密码重置令牌，并绑定用户当前密码。"""
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=PASSWORD_RESET_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "purpose": "password_reset",
        # 密码修改后该指纹会变化，旧重置令牌将自动失效
        "pwd": hashlib.sha256(hashed_password.encode()).hexdigest(),
        "exp": expire
    }

    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_password_reset_token(token: str) -> dict:
    """验证重置令牌的签名、有效期和用途。"""
    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

    if payload.get("purpose") != "password_reset":
        raise jwt.InvalidTokenError("Invalid token purpose")

    return payload


def password_fingerprint(hashed_password: str) -> str:
    """生成密码哈希指纹，用于判断重置令牌是否已失效。"""
    return hashlib.sha256(hashed_password.encode()).hexdigest()
