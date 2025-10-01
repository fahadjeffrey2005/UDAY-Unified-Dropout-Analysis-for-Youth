#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Python script to analyze a single student's dropout risk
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
        # Get student data from command line argument
        if len(sys.argv) < 2:
            print(json.dumps({"error": "No student data provided"}))
            sys.exit(1)
        
        student_data = json.loads(sys.argv[1])
        
        # Analyze student risk
        result = model_service.analyze_student_risk(student_data)
        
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
        
        result = convert_numpy_types(result)
        
        # Output result as JSON
        print(json.dumps(result, indent=2))
        
    except Exception as e:
        error_result = {
            "error": str(e),
            "is_at_risk": False,
            "probability": 0.0,
            "risk_score": 0.0,
            "reasons": ["Error in analysis"],
            "model_used": "error"
        }
        print(json.dumps(error_result))
        sys.exit(1)

if __name__ == "__main__":
    main()
