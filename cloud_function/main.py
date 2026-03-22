import joblib
import numpy as np
import json
import os

# Load model globally for warm starts
model = None
MODEL_PATH = 'Model-2.pkl'

def load_model():
    global model
    if model is None:
        print(f"Loading model from {MODEL_PATH}...")
        try:
            model = joblib.load(MODEL_PATH)
            # If it's a dictionary, extract the model
            if isinstance(model, dict):
                if 'model' in model: model = model['model']
                elif 'classifier' in model: model = model['classifier']
        except Exception as e:
            print(f"Error loading model: {e}")
            raise e

def predict(request):
    """HTTP Cloud Function.
    Args:
        request (flask.Request): The request object.
    Returns:
        The response text, or any set of values that can be turned into a
        Response object using `make_response`.
    """
    # Set CORS headers for the preflight request
    if request.method == 'OPTIONS':
        headers = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Max-Age': '3600'
        }
        return ('', 204, headers)

    # Set CORS headers for the main request
    headers = {
        'Access-Control-Allow-Origin': '*'
    }

    try:
        load_model()
        
        request_json = request.get_json(silent=True)
        if request_json and 'features' in request_json:
            features = request_json['features']
            
            # Reshape for single sample prediction
            # Ensure it's 2D array: [[f1, f2, ...]]
            input_data = np.array(features).reshape(1, -1)
            
            # Predict probability
            if hasattr(model, 'predict_proba'):
                proba = model.predict_proba(input_data)[0]
                # Assuming binary classification, we want the probability of the positive class (1)
                # Check classes_ attribute if needed, but usually index 1 is positive
                probability = proba[1]
            else:
                 # Fallback if no probability
                prediction = model.predict(input_data)[0]
                probability = float(prediction)

            return (json.dumps({'probability': probability}), 200, headers)
        else:
            return (json.dumps({'error': 'No features provided'}), 400, headers)

    except Exception as e:
        print(f"Prediction error: {e}")
        return (json.dumps({'error': str(e)}), 500, headers)
