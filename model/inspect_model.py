import joblib
import pickle
import sys

INPUT_PKL = 'Model-2.pkl'

def inspect():
    print(f"Loading {INPUT_PKL}...")
    try:
        with open(INPUT_PKL, 'rb') as f:
            model = pickle.load(f)
    except:
        model = joblib.load(INPUT_PKL)
    
    actual_model = model
    if isinstance(model, dict):
        if 'model' in model:
            actual_model = model['model']
        elif 'classifier' in model:
            actual_model = model['classifier']
        
        # Check for feature names in the dictionary
        if 'feature_names' in model:
            print(f"Feature names in dict: {model['feature_names']}")
    
    # Check sklearn feature names
    if hasattr(actual_model, 'feature_names_in_'):
        print(f"Feature names in model: {actual_model.feature_names_in_}")
    else:
        print("No feature_names_in_ found.")

if __name__ == '__main__':
    inspect()
