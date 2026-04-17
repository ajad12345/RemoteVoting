from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional, Dict, Any
import time
from datetime import datetime, timedelta

import models, schemas, security, ml
import addons.models
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

# Simple In-Memory API Cache
API_CACHE: Dict[str, Any] = {}
CACHE_TTL = 3 # 3 seconds

def get_cache(key):
    if key in API_CACHE and time.time() - API_CACHE[key]['time'] < CACHE_TTL:
        return API_CACHE[key]['data']
    return None

def set_cache(key, data):
    API_CACHE[key] = {'data': data, 'time': time.time()}

# Mock Notification System
def send_mock_notification(user_id: str, message: str, type: str = "EMAIL"):
    import datetime
    print(f"\n[{datetime.datetime.now().isoformat()}] [MOCK {type} NOTIFICATION]")
    print(f"Recipient: {user_id}")
    print(f"Message: {message}\n")

def init_db(db: Session):
    # Init settings
    settings = db.query(models.SystemSettings).first()
    if not settings:
        settings = models.SystemSettings(is_election_open=True)
        db.add(settings)
    
    # Init candidates
    if db.query(models.Candidate).count() == 0:
        candidates = [
            models.Candidate(name="Alice Johnson", party="Progressive Central", color="from-blue-500 to-indigo-600", initial="A"),
            models.Candidate(name="Bob Smith", party="Conservative Coalition", color="from-emerald-500 to-teal-600", initial="B"),
            models.Candidate(name="Charlie Davis", party="Independent Alliance", color="from-amber-500 to-orange-600", initial="C")
        ]
        db.add_all(candidates)
    
    # Init industry-ready mock announcements
    if db.query(addons.models.Announcement).count() == 0:
        announcements = [
            addons.models.Announcement(title="v2.4 Cryptographic Upgrade", content="All incoming votes are now secured with AES-GCM 256-bit encryption. The hash chains have been verified for the impending election cycle."),
            addons.models.Announcement(title="Scheduled Maintenance Notice", content="The main voting precinct servers will undergo zero-downtime rolling updates tomorrow at 02:00 UTC. System availability will not be affected."),
            addons.models.Announcement(title="Voter Registration Update", content="A reminder to all participants: Identity verification using the Isolation Forest anomaly detector is active globally. Ensure stable connections to prevent temporary blocks.")
        ]
        db.add_all(announcements)
    
    db.commit()

# Run initialization
with Session(engine) as session:
    init_db(session)

app = FastAPI(title="Secure IntelliVote API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from addons.router import router as addon_router
app.include_router(addon_router, prefix="/api/addons", tags=["addons"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = security.jwt.decode(token, security.SECRET_KEY, algorithms=[security.ALGORITHM])
        username: Optional[str] = payload.get("sub")
        if username is None:
            raise credentials_exception
    except security.JWTError:
        raise credentials_exception
    user = db.query(models.User).filter(models.User.username == username).first()
    if user is None:
        raise credentials_exception
    return user

@app.post("/auth/register", response_model=schemas.UserBase)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
        
    # Age Validation
    try:
        dob = datetime.strptime(user.date_of_birth, "%Y-%m-%d")
        today = datetime.utcnow()
        age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
        if age < 18:
            raise HTTPException(status_code=400, detail="Must be at least 18 years old to register. Verified via Mock Identity Service.")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")

    hashed_password = security.get_password_hash(user.password)
    
    new_user = models.User(
        username=user.username, 
        password_hash=hashed_password, 
        date_of_birth=user.date_of_birth,
        is_admin=user.is_admin
    )
    db.add(new_user)
    
    access_log = models.AccessLog(
        ip_address=user.username,
        action="register_attempt_success",
        login_speed_ms=0,
        frequency_count=1,
        anomaly_score=0
    )
    db.add(access_log)
    
    db.commit()
    db.refresh(new_user)
    
    # Generate industry-ready mock data for the new user profile
    demo_logs = [
        addons.models.ActivityLog(user_id=new_user.id, action="account_provisioned", details="Cryptographic keys generated and stored securely.", ip_address=user.username),
        addons.models.ActivityLog(user_id=new_user.id, action="security_scan", details="Passed initial biometric/identity verification checks.", ip_address="system")
    ]
    db.add_all(demo_logs)
    
    demo_notifs = [
        addons.models.Notification(user_id=new_user.id, title="Welcome to IntelliVote", message="Your secure voting profile has been initialized. All actions are logged and audited."),
        addons.models.Notification(user_id=new_user.id, title="Security Notice", message="Our Isolation Forest anomaly detection is actively monitoring your session to prevent unauthorized access.")
    ]
    db.add_all(demo_notifs)
    db.commit()
    
    send_mock_notification(str(new_user.username), f"Welcome to Secure IntelliVote, {new_user.username}. Your secure election credentials have been generated.", "EMAIL")
    
    return new_user

@app.post("/auth/login")
def login(login_data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == login_data.username).first()
    
    five_mins_ago = datetime.utcnow() - timedelta(minutes=5)
    logs_count = db.query(models.AccessLog).filter(
        models.AccessLog.ip_address == login_data.ip_address,
        models.AccessLog.timestamp >= five_mins_ago
    ).count()
    freq = logs_count + 1

    # Check Anomaly
    score = ml.check_anomaly(db, login_data.ip_address, login_data.login_speed_ms, freq)
    
    # Log access
    access_log = models.AccessLog(
        ip_address=login_data.ip_address,
        action="login_attempt",
        login_speed_ms=login_data.login_speed_ms,
        frequency_count=freq,
        anomaly_score=score
    )
    db.add(access_log)
    db.commit()

    if score < 0:
        raise HTTPException(status_code=403, detail="Access blocked due to anomalous activity (Bot detected).")

    if not user or not security.verify_password(login_data.password, str(user.password_hash)):
        raise HTTPException(status_code=401, detail="Incorrect username or password")

    # In a real app we'd send OTP. For this, we'll return a token instantly.
    access_token_expires = timedelta(minutes=security.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer", "is_admin": user.is_admin}

@app.post("/vote", response_model=schemas.VoteResponse)
def cast_vote(vote: schemas.VoteCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if current_user.has_voted:
        raise HTTPException(status_code=400, detail="User has already voted")
        
    settings = db.query(models.SystemSettings).first()
    if settings:
        if not settings.is_election_open:
            raise HTTPException(status_code=403, detail="Election is currently closed")

    # Verify candidate exists
    candidate = db.query(models.Candidate).filter(models.Candidate.id == vote.candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    # AES Encryption
    encrypted_candidate_id = security.encrypt_vote(str(vote.candidate_id))

    # SHA Hash Chain
    last_vote = db.query(models.Vote).order_by(models.Vote.id.desc()).first()
    previous_hash = last_vote.sha_hash if last_vote else "0" * 64
    sha_hash = security.compute_sha256(encrypted_candidate_id, str(previous_hash))

    new_vote = models.Vote(
        encrypted_candidate_id=encrypted_candidate_id,
        sha_hash=sha_hash,
        previous_hash=previous_hash
    )
    db.add(new_vote)
    
    setattr(current_user, 'has_voted', True)
    setattr(current_user, 'receipt_hash', sha_hash)
    
    access_log = models.AccessLog(
        ip_address=f"user_{current_user.id}",
        action="cast_vote_success",
        login_speed_ms=0,
        frequency_count=1,
        anomaly_score=0
    )
    db.add(access_log)
    
    db.commit()
    db.refresh(new_vote)
    
    send_mock_notification(f"user_{current_user.id}", f"Your secure vote has been cryptographically secured with receipt ID: {sha_hash}.", "SMS")
    
    return new_vote

@app.get("/admin/results", response_model=List[schemas.VoteResult])
def get_results(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    cached = get_cache("admin_results")
    if cached:
        return cached

    votes = db.query(models.Vote).all()
    tallies: Dict[int, int] = {}
    for vote in votes:
        candidate_id = int(security.decrypt_vote(str(vote.encrypted_candidate_id)))
        tallies[candidate_id] = tallies.get(candidate_id, 0) + 1
        
    results = [{"candidate_id": k, "count": v} for k, v in tallies.items()]
    set_cache("admin_results", results)
    return results

@app.get("/admin/voters", response_model=List[schemas.VoterDetailsResponse])
def get_voted_voters(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    voters = db.query(models.User).filter(models.User.has_voted == True).all()
    return voters

@app.get("/admin/logs", response_model=List[schemas.AccessLogResponse])
def get_logs(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    logs = db.query(models.AccessLog).order_by(models.AccessLog.timestamp.desc()).limit(100).all()
    return logs

@app.get("/candidates", response_model=List[schemas.CandidateResponse])
def get_candidates(db: Session = Depends(get_db)):
    cached = get_cache("candidates")
    if cached:
        return cached
    candidates = db.query(models.Candidate).all()
    set_cache("candidates", candidates)
    return candidates

@app.post("/admin/candidates", response_model=schemas.CandidateResponse)
def add_candidate(candidate: schemas.CandidateCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    new_candidate = models.Candidate(**candidate.model_dump())
    db.add(new_candidate)
    
    access_log = models.AccessLog(
        ip_address=f"admin_{current_user.id}",
        action="candidate_added",
        login_speed_ms=0,
        frequency_count=1,
        anomaly_score=0
    )
    db.add(access_log)
    
    db.commit()
    db.refresh(new_candidate)
    return new_candidate

@app.delete("/admin/candidates/{candidate_id}")
def delete_candidate(candidate_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
        
    db.delete(candidate)
    
    access_log = models.AccessLog(
        ip_address=f"admin_{current_user.id}",
        action="candidate_deleted",
        login_speed_ms=0,
        frequency_count=1,
        anomaly_score=0
    )
    db.add(access_log)
    
    db.commit()
    return {"status": "success"}

@app.get("/settings", response_model=schemas.SettingsResponse)
def get_settings(db: Session = Depends(get_db)):
    settings = db.query(models.SystemSettings).first()
    return settings

@app.post("/admin/settings/toggle")
def toggle_settings(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    settings = db.query(models.SystemSettings).first()
    if not settings:
        raise HTTPException(status_code=500, detail="Settings missing")
    settings.is_election_open = not settings.is_election_open
    
    access_log = models.AccessLog(
        ip_address=f"admin_{current_user.id}",
        action=f"election_toggled_{settings.is_election_open}",
        login_speed_ms=0,
        frequency_count=1,
        anomaly_score=0
    )
    db.add(access_log)
    
    db.commit()
    return {"is_election_open": settings.is_election_open}

@app.get("/user/receipt")
def get_receipt(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return {
        "has_voted": current_user.has_voted,
        "receipt_hash": current_user.receipt_hash,
        "username": current_user.username
    }

