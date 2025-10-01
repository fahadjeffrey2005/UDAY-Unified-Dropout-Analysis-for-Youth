#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Training Script for Student Dropout Risk Model
Based on the original model.py from the user
"""

import pandas as pd
from sklearn.linear_model import LogisticRegression
import joblib
import os
import sys
import json

# Add the services directory to Python path
sys.path.append(os.path.join(os.path.dirname(__file__), 'services'))

from modelService import model_service

def main():
    print("🎓 Student Dropout Risk Model Training")
    print("=" * 50)
    
    # Get data file path
    if len(sys.argv) > 1:
        data_file = sys.argv[1]
    else:
        data_file = input("Enter path to your training data Excel file: ").strip()
    
    if not os.path.exists(data_file):
        print(f"❌ File not found: {data_file}")
        return False
    
    try:
        # Load the data
        print(f"📊 Loading data from: {data_file}")
        df = pd.read_excel(data_file)
        
        print(f"✅ Data loaded successfully!")
        print(f"   Shape: {df.shape}")
        print(f"   Columns: {list(df.columns)}")
        
        # Get target column from command line or input
        if len(sys.argv) > 2:
            target_col = sys.argv[2]
        else:
            target_col = input("Enter target column name (default 'DropoutRisk'): ").strip() or "DropoutRisk"
        
        if target_col not in df.columns:
            print(f"❌ Target column '{target_col}' not found in data")
            return False
        
        # Get feature columns
        feature_cols = [c for c in df.columns if c != target_col]
        print(f"🔍 Using features: {feature_cols}")
        print(f"🎯 Target column: {target_col}")
        
        # Get thresholds from command line or input
        if len(sys.argv) > 3:
            try:
                thresholds = json.loads(sys.argv[3])
                print(f"📋 Thresholds from command line: {thresholds}")
            except json.JSONDecodeError:
                print("⚠️  Invalid thresholds JSON, using interactive mode")
                thresholds = {}
        else:
            thresholds = {}
        
        # Set thresholds for each feature (interactive mode if not provided)
        if not thresholds:
            print("\n📏 Setting thresholds for each feature (leave blank if none):")
            for col in feature_cols:
                cond = input(f"Enter condition for {col}: ").strip()
                thresholds[col] = cond if cond else None
        
        print(f"📋 Final thresholds: {thresholds}")
        
        # Train the model
        print("\n🤖 Training model...")
        success = model_service.train_model_from_data(
            data_file_path=data_file,
            target_column=target_col,
            thresholds=thresholds
        )
        
        if success:
            print("\n🎉 Model training completed successfully!")
            print("✅ The model is now ready to use in the web application")
            
            # Test the model with sample data
            print("\n🧪 Testing model with sample data...")
            sample_data = {}
            for col in feature_cols:
                sample_data[col] = float(input(f"Enter sample value for {col}: ") or "0")
            
            result = model_service.analyze_student_risk(sample_data)
            print(f"📊 Sample analysis result:")
            print(f"   At Risk: {result['is_at_risk']}")
            print(f"   Probability: {result['probability']}%")
            print(f"   Reasons: {', '.join(result['reasons'])}")
            
        else:
            print("❌ Model training failed")
            return False
            
    except Exception as e:
        print(f"❌ Error during training: {e}")
        return False
    
    return True

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
