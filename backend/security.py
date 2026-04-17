import os
import hashlib
from datetime import datetime, timedelta
import jwt
from jwt.exceptions import PyJWTError as JWTError
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
import bcrypt

SECRET_KEY = "super-secret-key-change-me"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# AES-256 Key should be 32 bytes
AES_KEY = b"12345678901234567890123456789012" 

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

def get_password_hash(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

from typing import Optional

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def encrypt_vote(candidate_id: str) -> str:
    iv = os.urandom(12)
    cipher = Cipher(algorithms.AES(AES_KEY), modes.GCM(iv))
    encryptor = cipher.encryptor()
    ciphertext = encryptor.update(candidate_id.encode()) + encryptor.finalize()
    return (iv + ciphertext + encryptor.tag).hex()

def decrypt_vote(encrypted_hex: str) -> str:
    data = bytes.fromhex(encrypted_hex)
    iv = data[:12]
    tag = data[-16:]
    ciphertext = data[12:-16]
    cipher = Cipher(algorithms.AES(AES_KEY), modes.GCM(iv, tag))
    decryptor = cipher.decryptor()
    return (decryptor.update(ciphertext) + decryptor.finalize()).decode()

def compute_sha256(encrypted_vote: str, previous_hash: str) -> str:
    data = encrypted_vote + previous_hash
    return hashlib.sha256(data.encode()).hexdigest()
