from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str
    date_of_birth: str
    is_admin: bool = False

class UserLogin(UserBase):
    password: str
    ip_address: str
    login_speed_ms: float

class Token(BaseModel):
    access_token: str
    token_type: str

class VoteCreate(BaseModel):
    candidate_id: int

class VoteResponse(BaseModel):
    id: int
    sha_hash: str
    timestamp: datetime
    
    class Config:
        from_attributes = True

class VoteResult(BaseModel):
    candidate_id: int
    count: int

class VoterDetailsResponse(BaseModel):
    username: str
    date_of_birth: str
    has_voted: bool
    receipt_hash: Optional[str]

    class Config:
        from_attributes = True

class AccessLogResponse(BaseModel):
    id: int
    ip_address: str
    action: str
    login_speed_ms: float
    frequency_count: int
    anomaly_score: Optional[float]
    timestamp: datetime

    class Config:
        from_attributes = True

class CandidateBase(BaseModel):
    name: str
    party: str
    color: str
    initial: str

class CandidateCreate(CandidateBase):
    pass

class CandidateResponse(CandidateBase):
    id: int

    class Config:
        from_attributes = True

class SettingsResponse(BaseModel):
    is_election_open: bool

    class Config:
        from_attributes = True
