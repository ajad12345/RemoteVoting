from sklearn.ensemble import IsolationForest
import numpy as np
from sqlalchemy.orm import Session
from models import AccessLog

check_count = 0
is_trained = False
model = IsolationForest(contamination=0.1, random_state=42)

def check_anomaly(db: Session, ip_address: str, login_speed_ms: float, frequency_count: int) -> float:
    global is_trained, check_count
    check_count += 1
    
    if not is_trained or check_count % 100 == 0:
        logs = db.query(AccessLog).order_by(AccessLog.timestamp.desc()).limit(200).all()
        # default baseline to ensure enough variation for fitting
        data = [[50, 1], [300, 1], [600, 2], [200, 3], [700, 1], [100, 1], [400, 1], [800, 1], [1000, 1]]
        
        for log in logs:
            if log.login_speed_ms is not None and log.frequency_count is not None:
                data.append([float(log.login_speed_ms), int(log.frequency_count)])
                
        X = np.array(data)
        model.fit(X)
        is_trained = True
        
    current_X = np.array([[login_speed_ms, frequency_count]])
    score = model.decision_function(current_X)[0]
    return float(score)
