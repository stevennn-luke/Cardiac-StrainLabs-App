import joblib
import numpy as np
import tensorflow as tf

# Paths
INPUT_PKL = 'Model-2.pkl'
OUTPUT_TFLITE = 'model.tflite'

def convert():
    print(f"Loading {INPUT_PKL}...")
    model = joblib.load(INPUT_PKL)
    print(f"Model loaded: {type(model)}")
    
    # Check model properties
    n_features = model.n_features_in_
    n_classes = len(model.classes_)
    
    print(f"Features: {n_features}")
    print(f"Classes: {model.classes_}")
    print(f"Number of classes: {n_classes}")
    print(f"Coefficients shape: {model.coef_.shape}")
    print(f"Intercept shape: {model.intercept_.shape}")
    
    # Create Keras model that replicates sklearn LogisticRegression
    # For multi-class: output = softmax(X @ coef.T + intercept)
    
    inputs = tf.keras.Input(shape=(n_features,), name='keras_tensor')
    
    # Dense layer with softmax activation
    # sklearn stores coef as (n_classes, n_features)
    # Keras Dense expects (n_features, n_classes) so we transpose
    outputs = tf.keras.layers.Dense(
        n_classes,
        activation='softmax',
        kernel_initializer=tf.keras.initializers.Constant(model.coef_.T),
        bias_initializer=tf.keras.initializers.Constant(model.intercept_),
        name='output'
    )(inputs)
    
    keras_model = tf.keras.Model(inputs=inputs, outputs=outputs)
    
    print("\nKeras model summary:")
    keras_model.summary()
    
    # Test the Keras model against sklearn
    print("\n=== Verification ===")
    test_inputs = [
        [22.5, 0.5, 0, 80, 60, -20],  # Healthy
        [33.0, 2.03, 1, 1547, 52, -12]  # High risk
    ]
    
    for i, test_input in enumerate(test_inputs):
        test_array = np.array([test_input], dtype=np.float32)
        
        sklearn_pred = model.predict(test_array)
        sklearn_proba = model.predict_proba(test_array)
        
        keras_proba = keras_model.predict(test_array, verbose=0)
        keras_pred = np.argmax(keras_proba, axis=1)
        
        print(f"\nTest case {i+1}: {test_input[:3]}...")
        print(f"  sklearn prediction: {sklearn_pred[0]}")
        print(f"  sklearn probabilities: {sklearn_proba[0]}")
        print(f"  Keras prediction: {keras_pred[0]}")
        print(f"  Keras probabilities: {keras_proba[0]}")
        print(f"  Match: {np.allclose(sklearn_proba, keras_proba, atol=1e-5)}")
    
    # Convert to TFLite
    print("\n=== Converting to TFLite ===")
    converter = tf.lite.TFLiteConverter.from_keras_model(keras_model)
    
    # Optional: Optimize for size and latency
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    
    tflite_model = converter.convert()
    
    with open(OUTPUT_TFLITE, 'wb') as f:
        f.write(tflite_model)
    
    print(f"✓ Model saved to {OUTPUT_TFLITE}")
    
    # Verify TFLite model
    print("\n=== Verifying TFLite Model ===")
    interpreter = tf.lite.Interpreter(model_content=tflite_model)
    interpreter.allocate_tensors()
    
    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()
    
    print(f"Input shape: {input_details[0]['shape']}")
    print(f"Output shape: {output_details[0]['shape']}")
    
    for i, test_input in enumerate(test_inputs):
        test_array = np.array([test_input], dtype=np.float32)
        
        interpreter.set_tensor(input_details[0]['index'], test_array)
        interpreter.invoke()
        tflite_output = interpreter.get_tensor(output_details[0]['index'])
        
        sklearn_proba = model.predict_proba(test_array)
        
        print(f"\nTest case {i+1}:")
        print(f"  sklearn: {sklearn_proba[0]}")
        print(f"  TFLite:  {tflite_output[0]}")
        print(f"  Match: {np.allclose(sklearn_proba, tflite_output, atol=1e-5)}")
    
    print("\n✓ Conversion complete and verified!")

if __name__ == '__main__':
    convert()
