# -*- coding: utf-8 -*-
"""
Model Service for Student Dropout Risk Analysis
Integrates the trained logistic regression model with the web application
Based on the original model.py from the user
"""

import pandas as pd
import joblib
import operator
import os
import json
from typing import Dict, List, Tuple, Any

class ModelService:
    def __init__(self):
        self.model = None
        self.feature_cols = None
        self.target_col = None
        self.thresholds = {}
        self.margins = {}
        self.model_loaded = False
        self.load_model()
    
    def load_model(self):
        """Load the trained model and configuration"""
        try:
            # Try to load the actual trained model
            model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'dropout_model.pkl')
            
            if os.path.exists(model_path):
                saved_data = joblib.load(model_path)
                self.model = saved_data["model"]
                self.feature_cols = saved_data["columns"]
                self.target_col = saved_data["target"]
                self.thresholds = saved_data.get("thresholds", {})
                self.margins = saved_data.get("margins", {})
                self.model_loaded = True
                print("✅ Actual trained model loaded successfully!")
                print(f"   Features: {self.feature_cols}")
                print(f"   Thresholds: {self.thresholds}")
            else:
                print("⚠️  Trained model not found, using mock model")
                self.setup_mock_model()
                
        except Exception as e:
            print(f"❌ Error loading model: {e}")
            print("⚠️  Falling back to mock model")
            self.setup_mock_model()
    
    def setup_mock_model(self):
        """Setup mock model when actual model is not available"""
        # These will be set when the model is trained or loaded
        self.feature_cols = None
        self.target_col = 'DropoutRisk'
        self.model_loaded = False
        self.thresholds = {}
        self.margins = {}
        
        # Default feature columns (will be updated when model is loaded)
        self.default_features = [
            'Attendance', 'AverageScore', 'FeesPaid', 'ParentEducation', 
            'FamilyIncome', 'StudyHours', 'ExtracurricularActivities'
        ]
    
    def analyze_student_risk(self, student_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze a single student's risk of dropping out using the actual model
        Based on the original model.py logic
        
        Args:
            student_data: Dictionary containing student information
            
        Returns:
            Dictionary with risk analysis results
        """
        try:
            # Convert to DataFrame for processing
            student_df = pd.DataFrame([student_data])
            
            # Use feature columns from loaded model or default
            feature_cols = self.feature_cols if self.feature_cols else self.default_features
            
            # Ensure all required columns are present
            for col in feature_cols:
                if col not in student_df.columns:
                    student_df[col] = 0  # Default value for missing columns
            
            # Reorder columns to match training data
            student_df = student_df[feature_cols]
            
            if self.model_loaded and self.model is not None:
                # Use actual trained model - exact logic from model.py
                predictions = self.model.predict(student_df)
                probabilities = self.model.predict_proba(student_df)[:, 1] * 100
                
                # Process each student (in this case, just one)
                for i in range(len(student_df)):
                    prediction = predictions[i]
                    probability = probabilities[i]
                    
                    # Generate reasons using the exact logic from model.py
                    reasons = []
                    for col in feature_cols:
                        cond = self.thresholds.get(col)
                        if cond and self._check_condition(student_df.iloc[i][col], cond, col_name=col):
                            reasons.append(f"Needs improvement in {col}")
                    
                    if not reasons:
                        if prediction == 1:
                            reasons.append("Overall performance is weak compared to peers")
                        else:
                            reasons.append("All good – no major risk factors detected")
                    
                    is_at_risk = prediction == 1
                    risk_score = probability / 100  # Convert percentage back to decimal
                    
                    return {
                        'is_at_risk': is_at_risk,
                        'probability': round(probability, 2),
                        'risk_score': round(risk_score, 3),
                        'reasons': reasons,
                        'student_data': student_data,
                        'model_used': 'actual'
                    }
            else:
                # Use mock prediction when no model is loaded
                return self._mock_analysis(student_df.iloc[0], student_data)
            
        except Exception as e:
            print(f"❌ Error analyzing student risk: {e}")
            return {
                'is_at_risk': False,
                'probability': 0.0,
                'risk_score': 0.0,
                'reasons': ['Error in analysis'],
                'student_data': student_data,
                'error': str(e),
                'model_used': 'error'
            }
    
    def analyze_multiple_students(self, students_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Analyze multiple students' risk of dropping out
        
        Args:
            students_data: List of dictionaries containing student information
            
        Returns:
            List of dictionaries with risk analysis results
        """
        results = []
        for student_data in students_data:
            result = self.analyze_student_risk(student_data)
            results.append(result)
        return results
    
    def _calculate_mock_risk_score(self, student_row: pd.Series) -> float:
        """Calculate a mock risk score based on thresholds"""
        risk_factors = 0
        total_factors = len(self.feature_cols)
        
        for col in self.feature_cols:
            if self._check_condition(student_row[col], self.thresholds.get(col), col):
                risk_factors += 1
        
        # Calculate risk score (0-1)
        risk_score = risk_factors / total_factors
        
        # Add some randomness to make it more realistic
        import random
        risk_score += random.uniform(-0.1, 0.1)
        risk_score = max(0, min(1, risk_score))  # Clamp between 0 and 1
        
        return risk_score
    
    def _check_condition(self, value: float, condition: str, col_name: str = None) -> bool:
        """
        Check if a value meets a threshold condition
        Exact logic from the original model.py
        """
        if not condition:
            return False
        
        margin = self.margins.get(col_name, 0)
        
        # Handle numeric thresholds (exact logic from model.py)
        if condition.replace('.', '', 1).isdigit():
            threshold = float(condition)
            if col_name == "FeesPaid" and threshold == 0:
                return value == 0
            return value < threshold or value <= threshold + margin
        
        # Handle operator-based conditions (exact logic from model.py)
        ops = {
            "<": operator.lt,
            ">": operator.gt,
            "==": operator.eq,
            "<=": operator.le,
            ">=": operator.ge
        }
        
        for op_symbol, op_func in ops.items():
            if condition.startswith(op_symbol):
                try:
                    threshold = float(condition[len(op_symbol):])
                    if op_func(value, threshold):
                        return True
                    if op_symbol in ["<", "<="] and value <= threshold + margin:
                        return True
                except:
                    return False
        
        return False
    
    def _mock_analysis(self, student_row: pd.Series, student_data: Dict[str, Any]) -> Dict[str, Any]:
        """Mock analysis when no model is loaded"""
        # Simple mock logic based on common thresholds
        risk_factors = 0
        reasons = []
        
        if student_row.get('Attendance', 100) < 75:
            risk_factors += 1
            reasons.append("Needs improvement in Attendance")
        
        if student_row.get('AverageScore', 100) < 60:
            risk_factors += 1
            reasons.append("Needs improvement in AverageScore")
        
        if student_row.get('FeesPaid', 1) == 0:
            risk_factors += 1
            reasons.append("Needs improvement in FeesPaid")
        
        if student_row.get('ParentEducation', 20) < 10:
            risk_factors += 1
            reasons.append("Needs improvement in ParentEducation")
        
        if student_row.get('FamilyIncome', 100000) < 30000:
            risk_factors += 1
            reasons.append("Needs improvement in FamilyIncome")
        
        if student_row.get('StudyHours', 10) < 2:
            risk_factors += 1
            reasons.append("Needs improvement in StudyHours")
        
        if student_row.get('ExtracurricularActivities', 10) < 1:
            risk_factors += 1
            reasons.append("Needs improvement in ExtracurricularActivities")
        
        if not reasons:
            reasons.append("All good – no major risk factors detected")
        
        risk_score = risk_factors / 7  # 7 total factors
        is_at_risk = risk_score > 0.5
        probability = risk_score * 100
        
        return {
            'is_at_risk': is_at_risk,
            'probability': round(probability, 2),
            'risk_score': round(risk_score, 3),
            'reasons': reasons,
            'student_data': student_data,
            'model_used': 'mock'
        }
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get information about the loaded model"""
        return {
            'feature_columns': self.feature_cols,
            'target_column': self.target_col,
            'thresholds': self.thresholds,
            'model_loaded': self.model_loaded,
            'model_type': 'actual' if self.model_loaded else 'mock'
        }
    
    def train_model_from_data(self, data_file_path: str, target_column: str = 'DropoutRisk', thresholds: Dict[str, str] = None) -> bool:
        """
        Train a new model from data file
        This replicates the exact training logic from your model.py
        """
        try:
            from sklearn.linear_model import LogisticRegression
            
            # Load data
            df = pd.read_excel(data_file_path)
            
            # Prepare features and target (exact logic from model.py)
            feature_cols = [c for c in df.columns if c != target_column]
            X = df[feature_cols]
            y = df[target_column]
            
            # Train model (exact logic from model.py)
            model = LogisticRegression(max_iter=1000)
            model.fit(X, y)
            
            # Build margins (exact logic from model.py)
            margins = self._build_margins(df, frac=0.05)
            
            # Save model with all necessary data
            model_path = os.path.join(os.path.dirname(__file__), '..', 'models')
            os.makedirs(model_path, exist_ok=True)
            
            model_file = os.path.join(model_path, 'dropout_model.pkl')
            model_data = {
                "model": model, 
                "columns": feature_cols, 
                "target": target_column,
                "thresholds": thresholds or {},
                "margins": margins
            }
            joblib.dump(model_data, model_file)
            
            # Reload the model
            self.load_model()
            
            print(f"✅ Model trained and saved to {model_file}")
            return True
            
        except Exception as e:
            print(f"❌ Error training model: {e}")
            return False
    
    def _build_margins(self, df: pd.DataFrame, frac: float = 0.05) -> Dict[str, float]:
        """
        Build margins for threshold checking
        Exact logic from the original model.py
        """
        margins = {}
        for col in df.columns:
            if pd.api.types.is_numeric_dtype(df[col]):
                col_range = df[col].max() - df[col].min()
                margins[col] = round(frac * col_range, 2)
        return margins

# Global instance
model_service = ModelService()
