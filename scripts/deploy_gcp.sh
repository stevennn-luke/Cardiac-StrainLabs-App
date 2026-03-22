#!/bin/bash

# Configuration
PROJECT_ID="cardiac-strainlabs-486917"
KEY_FILE="gcp-key.json"
FUNCTION_NAME="predict"
REGION="us-central1"
RUNTIME="python311"
SOURCE_DIR="cloud_function"

# Activate Service Account
echo "Activating Service Account..."
gcloud auth activate-service-account --key-file="$KEY_FILE" || exit 1

# Deploy Function
echo "Deploying Cloud Function to $PROJECT_ID..."
# Note: This requires Cloud Functions API and Cloud Build API to be enabled on the project.
gcloud functions deploy "$FUNCTION_NAME" \
    --project="$PROJECT_ID" \
    --no-gen2 \
    --region="$REGION" \
    --runtime="$RUNTIME" \
    --source="$SOURCE_DIR" \
    --entry-point="predict" \
    --trigger-http \
    --allow-unauthenticated \
    --memory=512MB \
    --quiet

echo "Deployment complete! URL: https://$REGION-$PROJECT_ID.cloudfunctions.net/$FUNCTION_NAME"
