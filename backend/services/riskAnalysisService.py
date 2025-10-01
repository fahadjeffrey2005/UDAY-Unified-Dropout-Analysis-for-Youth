import pandas as pd
import joblib
import operator
import os
from typing import Dict, List, Tuple, Any

class RiskAnalysisService:
    def __init__(self):
        self.model = None
        self.feature_cols = None
        self.target_col = None
        self.thresholds = {}
        self.margins = {}
        self.load_model()
    
    def load_model(self):
        """Load the trained model and configuration"""
        try:
            # For now, we'll create a mock model structure
            # In production, you would load the actual trained model
            self.feature_cols = [
                'Attendance', 'AverageScore', 'FeesPaid', 'ParentEducation', 
                'FamilyIncome', 'StudyHours', 'ExtracurricularActivities'
            ]
            self.target_col = 'DropoutRisk'
            
            # Mock thresholds based on typical educational data
            self.thresholds = {
                'Attendance': '< 75',
                'AverageScore': '< 60',
                'FeesPaid': '== 0',
                'ParentEducation': '< 10',
                'FamilyIncome': '< 30000',
                'StudyHours': '< 2',
                'ExtracurricularActivities': '< 1'
            }
            
            # Mock margins for threshold checking
            self.margins = {
                'Attendance': 5.0,
                'AverageScore': 10.0,
                'FeesPaid': 0.0,
                'ParentEducation': 2.0,
                'FamilyIncome': 5000.0,
                'StudyHours': 0.5,
                'ExtracurricularActivities': 0.5
            }
            
            print("Risk Analysis Service initialized with mock model")
            
        except Exception as e:
            print(f"Error loading model: {e}")
            raise e
    
    def analyze_student_risk(self, student_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze a single student's risk of dropping out
        
        Args:
            student_data: Dictionary containing student information
            
        Returns:
            Dictionary with risk analysis results
        """
        try:
            # Convert to DataFrame for processing
            df = pd.DataFrame([student_data])
            
            # Ensure all required columns are present
            for col in self.feature_cols:
                if col not in df.columns:
                    df[col] = 0  # Default value for missing columns
            
            # Reorder columns to match training data
            df = df[self.feature_cols]
            
            # Mock prediction (replace with actual model prediction)
            # In production, you would use: prediction = self.model.predict(df)
            # probabilities = self.model.predict_proba(df)[:, 1] * 100
            
            # Mock prediction based on thresholds
            risk_score = self._calculate_mock_risk_score(df.iloc[0])
            is_at_risk = risk_score > 0.5
            probability = risk_score * 100
            
            # Generate reasons
            reasons = self._generate_risk_reasons(df.iloc[0])
            
            return {
                'is_at_risk': is_at_risk,
                'probability': round(probability, 2),
                'risk_score': round(risk_score, 3),
                'reasons': reasons,
                'student_data': student_data
            }
            
        except Exception as e:
            print(f"Error analyzing student risk: {e}")
            return {
                'is_at_risk': False,
                'probability': 0.0,
                'risk_score': 0.0,
                'reasons': ['Error in analysis'],
                'student_data': student_data,
                'error': str(e)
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
        """Check if a value meets a threshold condition"""
        if not condition:
            return False
        
        margin = self.margins.get(col_name, 0)
        
        # Handle numeric thresholds
        if condition.replace('.', '', 1).replace('-', '', 1).isdigit():
            threshold = float(condition)
            if col_name == "FeesPaid" and threshold == 0:
                return value == 0
            return value < threshold or value <= threshold + margin
        
        # Handle operator-based conditions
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
    
    def _generate_risk_reasons(self, student_row: pd.Series) -> List[str]:
        """Generate reasons for risk assessment"""
        reasons = []
        
        for col in self.feature_cols:
            condition = self.thresholds.get(col)
            if condition and self._check_condition(student_row[col], condition, col):
                reasons.append(f"Needs improvement in {col}")
        
        if not reasons:
            if student_row.get('AverageScore', 0) < 70:
                reasons.append("Overall performance is below average")
            else:
                reasons.append("All good – no major risk factors detected")
        
        return reasons
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get information about the loaded model"""
        return {
            'feature_columns': self.feature_cols,
            'target_column': self.target_col,
            'thresholds': self.thresholds,
            'model_loaded': self.model is not None
        }

# Global instance
risk_analysis_service = RiskAnalysisService()
