from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
import security
from fastapi.security import OAuth2PasswordBearer
from addons import models as addon_models
from addons import schemas as addon_schemas
from models import User, Vote, Candidate, AccessLog

router = APIRouter()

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
    user = db.query(User).filter(User.username == username).first()
    if user is None:
        raise credentials_exception
    return user


@router.get("/profile", response_model=addon_schemas.UserProfileResponse)
def get_user_profile(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Get current user's profile, creating it if it doesn't exist."""
    profile = db.query(addon_models.UserProfile).filter(addon_models.UserProfile.user_id == current_user.id).first()
    if not profile:
        profile = addon_models.UserProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile

@router.put("/profile", response_model=addon_schemas.UserProfileResponse)
def update_user_profile(profile_data: addon_schemas.UserProfileCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Update current user's profile."""
    profile = db.query(addon_models.UserProfile).filter(addon_models.UserProfile.user_id == current_user.id).first()
    if not profile:
        profile = addon_models.UserProfile(user_id=current_user.id)
        db.add(profile)
        
    for key, value in profile_data.model_dump(exclude_unset=True).items():
        setattr(profile, key, value)
        
    db.commit()
    db.refresh(profile)
    
    # Log activity
    log = addon_models.ActivityLog(user_id=current_user.id, action="profile_update", details="User updated their profile")
    db.add(log)
    db.commit()
    
    return profile

@router.get("/notifications", response_model=List[addon_schemas.NotificationResponse])
def get_notifications(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Get all notifications for the current user."""
    return db.query(addon_models.Notification)\
             .filter(addon_models.Notification.user_id == current_user.id)\
             .order_by(addon_models.Notification.created_at.desc())\
             .all()

@router.post("/notifications/read")
def mark_notifications_read(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Mark all notifications as read for current user."""
    db.query(addon_models.Notification)\
      .filter(addon_models.Notification.user_id == current_user.id)\
      .update({"is_read": True})
    db.commit()
    return {"status": "success"}

@router.get("/activity", response_model=List[addon_schemas.ActivityLogResponse])
def get_activity_logs(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """Get activity logs with pagination and optional search filter."""
    query = db.query(addon_models.ActivityLog)
    
    # If not admin, only see own logs
    if not current_user.is_admin:
        query = query.filter(addon_models.ActivityLog.user_id == current_user.id)
        
    if search:
        query = query.filter(
            (addon_models.ActivityLog.action.ilike(f"%{search}%")) | 
            (addon_models.ActivityLog.details.ilike(f"%{search}%"))
        )
        
    return query.order_by(addon_models.ActivityLog.created_at.desc()).offset(skip).limit(limit).all()

@router.get("/dashboard/stats", response_model=addon_schemas.DashboardStatsResponse)
def get_dashboard_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Get system health metrics and dashboard statistics. Admin only."""
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    total_users = db.query(User).count()
    total_votes = db.query(Vote).count()
    active_candidates = db.query(Candidate).count()
    recent_activity_count = db.query(addon_models.ActivityLog).count()
    
    return addon_schemas.DashboardStatsResponse(
        total_users=total_users,
        total_votes=total_votes,
        active_candidates=active_candidates,
        recent_activity_count=recent_activity_count
    )

def log_system_activity(db: Session, user_id: int, action: str, details: Optional[str] = None, ip_address: Optional[str] = None):
    """Helper function to log activity from other parts of the add."""
    log = addon_models.ActivityLog(
        user_id=user_id,
        action=action,
        details=details,
        ip_address=ip_address
    )
    db.add(log)
    db.commit()

@router.get("/announcements", response_model=List[addon_schemas.AnnouncementResponse])
def get_announcements(db: Session = Depends(get_db)):
    """Get all announcements."""
    return db.query(addon_models.Announcement).order_by(addon_models.Announcement.created_at.desc()).all()

@router.post("/announcements", response_model=addon_schemas.AnnouncementResponse)
def create_announcement(announcement: addon_schemas.AnnouncementCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Create a new announcement. Admin only."""
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    new_ann = addon_models.Announcement(**announcement.model_dump())
    db.add(new_ann)
    db.commit()
    db.refresh(new_ann)
    
    # Log activity
    log_system_activity(db, current_user.id, "announcement_created", f"Admin created announcement: {new_ann.title}")
    
    return new_ann
