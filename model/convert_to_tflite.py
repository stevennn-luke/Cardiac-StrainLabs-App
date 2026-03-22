import joblib
import numpy as np
import tensorflow as tf
import pickle
import sys

# Paths
INPUT_PKL = 'Model-2.pkl'
OUTPUT_TFLITE = 'model.tflite'

def convert():
    print(f"Loading {INPUT_PKL}...")
    try:
        with open(INPUT_PKL, 'rb') as f:
            model = pickle.load(f)
    except Exception as e:
        print(f"Pickle load failed: {e}")
        # Try joblib just in case
        model = joblib.load(INPUT_PKL)

    print(f"Model loaded: {type(model)}")
    
    scaler = None

    if isinstance(model, dict):
        print(f"Dictionary keys: {model.keys()}")
        # Auto-detect model and scaler
        actual_model = model.get('model')
        scaler = model.get('scaler')
        
        if not actual_model:
             for k, v in model.items():
                 if hasattr(v, 'predict'):
                     actual_model = v
                     print(f"Found model in key: {k}")
                     break
        
        if not scaler:
             for k, v in model.items():
                 if "scaler" in k.lower() or "scale" in k.lower():
                     scaler = v
                     print(f"Found scaler in key: {k}")
                     break
        
        model = actual_model

    # Check if it's a sklearn model
    if not hasattr(model, 'predict'):
        print("Error: Loaded object does not look like a model (no predict method).")
        return

    # Create a representative dataset for calibration (random data based on input shape)
    n_features = 0
    if hasattr(model, 'n_features_in_'):
        n_features = model.n_features_in_
    elif hasattr(model, 'coef_'):
        n_features = model.coef_.shape[-1]
    
    if n_features == 0:
        n_features = 10 
        print(f"Warning: Could not detect feature count, defaulting to {n_features}")
    else:
        print(f"Detected {n_features} features.")

    # --- Conversion Strategy: Scikit-learn -> Keras -> TFLite ---
    wrapper_model = None
    
    from sklearn.linear_model import LogisticRegression
    
    if isinstance(model, LogisticRegression):
        print("Detected LogisticRegression. Porting to Keras...")
        
        # Extract Scaler props if present
        mean = 0
        scale = 1
        if scaler and hasattr(scaler, 'mean_') and hasattr(scaler, 'scale_'):
            print("Found StandardScaler. Baking into model...")
            mean = scaler.mean_
            scale = scaler.scale_
        
        inputs = tf.keras.Input(shape=(n_features,))
        
        # Implement Scaling: (x - mean) / scale
        x = inputs
        if scaler:
             # tf.keras.layers.Normalization is great but we have constant values
             # Vectorized logic: (x - mean) / scale
             x = (x - tf.constant(mean, dtype=tf.float32)) / tf.constant(scale, dtype=tf.float32)

        # Logistic Regression Layer
        # Output = Sigmoid(Wx + b)
        outputs = tf.keras.layers.Dense(
            1, 
            activation='sigmoid',
            kernel_initializer=tf.keras.initializers.Constant(model.coef_.T),
            bias_initializer=tf.keras.initializers.Constant(model.intercept_)
        )(x)
        
        keras_model = tf.keras.Model(inputs=inputs, outputs=outputs)
        wrapper_model = keras_model

    elif "RandomForest" in str(type(model)) or "DecisionTree" in str(type(model)):
         print("Detected Tree model. Using hummingbird-ml (if available) or generic porting.")
         try:
             import hummingbird.ml
             print("Converting using Hummingbird...")
             wrapper_model = hummingbird.ml.convert(model, 'keras')
             wrapper_model = wrapper_model.model 
             
             if scaler:
                 print("WARNING: Scaler found but Tree conversion with Scaler not implemented in this script.")
                 print("You must scale inputs manually in JS before passing to model.")
         except ImportError:
             print("Error: For Tree models, please install hummingbird-ml: pip install hummingbird-ml")
             return

    if wrapper_model:
        # Save to TFLite
        converter = tf.lite.TFLiteConverter.from_keras_model(wrapper_model)
        tflite_model = converter.convert()

        with open(OUTPUT_TFLITE, 'wb') as f:
            f.write(tflite_model)
        
        print(f"Success! Model saved to {OUTPUT_TFLITE}")

if __name__ == '__main__':
    convert()
