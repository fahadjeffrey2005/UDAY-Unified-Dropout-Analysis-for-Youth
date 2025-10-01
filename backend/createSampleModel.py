#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Create a sample trained model for testing
This creates a model with sample data to test the integration
"""

import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
import joblib
import os
import sys

# Add the services directory to Python path
sys.path.append(os.path.join(os.path.dirname(__file__), 'services'))

def create_sample_data():
    """Create sample training data"""
    np.random.seed(42)  # For reproducible results
    
    n_samples = 1000
    
    # Generate sample data
    data = {
        'Attendance': np.random.normal(80, 15, n_samples),
        'AverageScore': np.random.normal(70, 20, n_samples),
        'FeesPaid': np.random.choice([0, 25000, 50000, 75000, 100000], n_samples, p=[0.1, 0.2, 0.3, 0.25, 0.15]),
        'ParentEducation': np.random.normal(12, 4, n_samples),
        'FamilyIncome': np.random.normal(50000, 20000, n_samples),
        'StudyHours': np.random.normal(3, 1.5, n_samples),
        'ExtracurricularActivities': np.random.poisson(2, n_samples)
    }
    
    # Clamp values to reasonable ranges
    data['Attendance'] = np.clip(data['Attendance'], 0, 100)
    data['AverageScore'] = np.clip(data['AverageScore'], 0, 100)
    data['ParentEducation'] = np.clip(data['ParentEducation'], 0, 20)
    data['FamilyIncome'] = np.clip(data['FamilyIncome'], 0, 200000)
    data['StudyHours'] = np.clip(data['StudyHours'], 0, 10)
    data['ExtracurricularActivities'] = np.clip(data['ExtracurricularActivities'], 0, 10)
    
    # Create target variable based on risk factors
    dropout_risk = np.zeros(n_samples)
    
    # High risk if attendance < 70
    dropout_risk += (data['Attendance'] < 70) * 0.3
    
    # High risk if average score < 50
    dropout_risk += (data['AverageScore'] < 50) * 0.3
    
    # High risk if fees not paid
    dropout_risk += (data['FeesPaid'] == 0) * 0.2
    
    # High risk if parent education < 8
    dropout_risk += (data['ParentEducation'] < 8) * 0.1
    
    # High risk if family income < 30000
    dropout_risk += (data['FamilyIncome'] < 30000) * 0.1
    
    # High risk if study hours < 2
    dropout_risk += (data['StudyHours'] < 2) * 0.1
    
    # High risk if no extracurricular activities
    dropout_risk += (data['ExtracurricularActivities'] < 1) * 0.1
    
    # Add some randomness
    dropout_risk += np.random.normal(0, 0.1, n_samples)
    
    # Convert to binary (0 or 1)
    data['DropoutRisk'] = (dropout_risk > 0.5).astype(int)
    
    return pd.DataFrame(data)

def main():
    print("🎓 Creating Sample Trained Model")
    print("=" * 40)
    
    try:
        # Create sample data
        print("📊 Generating sample training data...")
        df = create_sample_data()
        
        print(f"✅ Sample data created!")
        print(f"   Shape: {df.shape}")
        print(f"   Dropout rate: {df['DropoutRisk'].mean():.2%}")
        
        # Prepare features and target
        feature_cols = [c for c in df.columns if c != 'DropoutRisk']
        X = df[feature_cols]
        y = df['DropoutRisk']
        
        print(f"🔍 Features: {feature_cols}")
        
        # Train model
        print("🤖 Training logistic regression model...")
        model = LogisticRegression(max_iter=1000, random_state=42)
        model.fit(X, y)
        
        # Build margins (from original model.py logic)
        margins = {}
        for col in feature_cols:
            if pd.api.types.is_numeric_dtype(df[col]):
                col_range = df[col].max() - df[col].min()
                margins[col] = round(0.05 * col_range, 2)
        
        # Set thresholds (based on the risk factors used)
        thresholds = {
            'Attendance': '< 70',
            'AverageScore': '< 50',
            'FeesPaid': '== 0',
            'ParentEducation': '< 8',
            'FamilyIncome': '< 30000',
            'StudyHours': '< 2',
            'ExtracurricularActivities': '< 1'
        }
        
        # Save model
        model_path = os.path.join(os.path.dirname(__file__), 'models')
        os.makedirs(model_path, exist_ok=True)
        
        model_file = os.path.join(model_path, 'dropout_model.pkl')
        model_data = {
            "model": model,
            "columns": feature_cols,
            "target": "DropoutRisk",
            "thresholds": thresholds,
            "margins": margins
        }
        
        joblib.dump(model_data, model_file)
        
        print(f"✅ Model saved to: {model_file}")
        print(f"📋 Thresholds: {thresholds}")
        print(f"📏 Margins: {margins}")
        
        # Test the model
        print("\n🧪 Testing model...")
        from modelService import model_service
        
        # Reload the model
        model_service.load_model()
        
        # Test with a high-risk student
        test_data = {
            'Attendance': 60,
            'AverageScore': 45,
            'FeesPaid': 0,
            'ParentEducation': 6,
            'FamilyIncome': 25000,
            'StudyHours': 1,
            'ExtracurricularActivities': 0
        }
        
        result = model_service.analyze_student_risk(test_data)
        print(f"📊 High-risk student test:")
        print(f"   At Risk: {result['is_at_risk']}")
        print(f"   Probability: {result['probability']}%")
        print(f"   Reasons: {', '.join(result['reasons'])}")
        
        # Test with a low-risk student
        test_data2 = {
            'Attendance': 90,
            'AverageScore': 85,
            'FeesPaid': 50000,
            'ParentEducation': 16,
            'FamilyIncome': 80000,
            'StudyHours': 4,
            'ExtracurricularActivities': 3
        }
        
        result2 = model_service.analyze_student_risk(test_data2)
        print(f"\n📊 Low-risk student test:")
        print(f"   At Risk: {result2['is_at_risk']}")
        print(f"   Probability: {result2['probability']}%")
        print(f"   Reasons: {', '.join(result2['reasons'])}")
        
        print("\n🎉 Sample model created and tested successfully!")
        print("✅ The model is now ready to use in the web application")
        
    except Exception as e:
        print(f"❌ Error creating sample model: {e}")
        return False
    
    return True

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
