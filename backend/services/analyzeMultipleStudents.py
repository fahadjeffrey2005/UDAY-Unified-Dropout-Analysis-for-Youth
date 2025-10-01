#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Python script to analyze multiple students' dropout risk
Called from Node.js backend
"""

import sys
import json
import os

# Add the services directory to Python path
sys.path.append(os.path.dirname(__file__))

from modelService import model_service

def main():
    try:
        # Get students data from command line argument
        if len(sys.argv) < 2:
            print(json.dumps({"error": "No students data provided"}))
            sys.exit(1)
        
        students_data = json.loads(sys.argv[1])
        
        # Analyze multiple students risk
        results = model_service.analyze_multiple_students(students_data)
        
        # Convert numpy types to Python types for JSON serialization
        def convert_numpy_types(obj):
            if isinstance(obj, dict):
                return {key: convert_numpy_types(value) for key, value in obj.items()}
            elif isinstance(obj, list):
                return [convert_numpy_types(item) for item in obj]
            elif hasattr(obj, 'item'):  # numpy scalar
                return obj.item()
            else:
                return obj
        
        results = convert_numpy_types(results)
        
        # Calculate overall statistics
        total_students = len(results)
        at_risk_students = len([r for r in results if r['is_at_risk']])
        average_risk_score = sum(r['risk_score'] for r in results) / total_students if total_students > 0 else 0
        
        # Output result as JSON
        result = {
            "total_students": total_students,
            "at_risk_students": at_risk_students,
            "average_risk_score": round(average_risk_score, 3),
            "students": results
        }
        
        print(json.dumps(result, indent=2))
        
    except Exception as e:
        error_result = {
            "error": str(e),
            "total_students": 0,
            "at_risk_students": 0,
            "average_risk_score": 0.0,
            "students": []
        }
        print(json.dumps(error_result))
        sys.exit(1)

if __name__ == "__main__":
    main()
