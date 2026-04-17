from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password_hash = Column(String)
    date_of_birth = Column(String)
    is_admin = Column(Boolean, default=False)
    has_voted = Column(Boolean, default=False)
    receipt_hash = Column(String, nullable=True)
    
class Vote(Base):
    __tablename__ = "votes"

    id = Column(Integer, primary_key=True, index=True)
    encrypted_candidate_id = Column(String)
    sha_hash = Column(String, unique=True, index=True)
    previous_hash = Column(String)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    party = Column(String)
    color = Column(String)
    initial = Column(String)

class SystemSettings(Base):
    __tablename__ = "system_settings"

    id = Column(Integer, primary_key=True, index=True)
    is_election_open = Column(Boolean, default=True)

class AccessLog(Base):
    __tablename__ = "access_logs"

    id = Column(Integer, primary_key=True, index=True)
    ip_address = Column(String, index=True)
    action = Column(String)
    login_speed_ms = Column(Float)
    frequency_count = Column(Integer)
    anomaly_score = Column(Float, nullable=True) # Negative is anomaly based on Isolation Forest
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
