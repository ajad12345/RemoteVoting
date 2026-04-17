import urllib.request
import json

BASE_URL = "http://127.0.0.1:8000"

def make_request(method, path, data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {}
    if data is not None:
        data = json.dumps(data).encode('utf-8')
        headers['Content-Type'] = 'application/json'
    if token:
        headers['Authorization'] = f"Bearer {token}"
        
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as response:
            return response.getcode(), response.read().decode('utf-8')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8')
    except Exception as e:
        return 0, str(e)

try:
    print("Registering admin...")
    code, text = make_request("POST", "/auth/register", {"username": "admin", "password": "password", "date_of_birth": "1990-01-01", "is_admin": True})
    print(code, text)

    print("Registering voter...")
    code, text = make_request("POST", "/auth/register", {"username": "voter", "password": "password", "date_of_birth": "1990-01-01", "is_admin": False})
    print(code, text)

    print("Login admin...")
    code, text = make_request("POST", "/auth/login", {"username": "admin", "password": "password", "ip_address": "127.0.0.1", "login_speed_ms": 300})
    print(code, text)
    admin_token = json.loads(text).get("access_token") if code == 200 else None

    print("Login voter...")
    code, text = make_request("POST", "/auth/login", {"username": "voter", "password": "password", "ip_address": "127.0.0.1", "login_speed_ms": 400})
    print(code, text)
    voter_token = json.loads(text).get("access_token") if code == 200 else None

    if voter_token:
        print("Voting...")
        code, text = make_request("POST", "/vote", {"candidate_id": 1}, token=voter_token)
        print(code, text)

    if admin_token:
        print("Admin results...")
        code, text = make_request("GET", "/admin/results", token=admin_token)
        print(code, text)
except Exception as e:
    print("Error:", e)
