from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

response = client.post("/auth/register", json={"username": "test_user_3", "password": "password", "is_admin": False})
if response.status_code != 200:
    print(response.status_code)
    print(response.json())
else:
    print("Success")
