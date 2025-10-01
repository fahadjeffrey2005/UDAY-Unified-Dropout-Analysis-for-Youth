#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Python script to get model information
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
        # Get model information
        model_info = model_service.get_model_info()
        
        # Output result as JSON
        print(json.dumps(model_info, indent=2))
        
    except Exception as e:
        error_result = {
            "error": str(e),
            "feature_columns": [],
            "target_column": "DropoutRisk",
            "thresholds": {},
            "model_loaded": False,
            "model_type": "error"
        }
        print(json.dumps(error_result))
        sys.exit(1)

if __name__ == "__main__":
    main()
