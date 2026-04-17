from fastapi.testclient import TestClient
from backend.main import app
import json

client = TestClient(app)

response = client.post("/auth/register", json={"username": "test_user_2", "password": "password", "is_admin": False})
if response.status_code != 200:
    print(response.status_code)
    print(response.text)
else:
    print("Success")
