import numpy as np
from sklearn.ensemble import IsolationForest

def detect_anomaly(vitals_history, new_value):
    # vitals_history: list of previous heart rates
    # new_value: latest reading
    data = np.array(vitals_history + [new_value]).reshape(-1, 1)
    model = IsolationForest(contamination=0.1, random_state=42)
    model.fit(data)
    prediction = model.predict([[new_value]])
    return prediction[0] == -1 # True == anomaly
