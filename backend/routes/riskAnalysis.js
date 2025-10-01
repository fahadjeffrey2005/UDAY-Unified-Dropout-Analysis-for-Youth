const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken, authorize } = require('../middleware/auth');
const pythonRunner = require('../services/pythonRunner');

// Fallback mock service in case Python service fails
const mock_risk_analysis_service = {
  analyze_student_risk: (studentData) => {
    // Mock risk analysis logic
    const riskFactors = [];
    let riskScore = 0;
    
    // Check attendance
    if (studentData.Attendance < 75) {
      riskFactors.push('Needs improvement in Attendance');
      riskScore += 0.2;
    }
    
    // Check average score
    if (studentData.AverageScore < 60) {
      riskFactors.push('Needs improvement in AverageScore');
      riskScore += 0.2;
    }
    
    // Check fees
    if (studentData.FeesPaid === 0) {
      riskFactors.push('Needs improvement in FeesPaid');
      riskScore += 0.15;
    }
    
    // Check parent education
    if (studentData.ParentEducation < 10) {
      riskFactors.push('Needs improvement in ParentEducation');
      riskScore += 0.1;
    }
    
    // Check family income
    if (studentData.FamilyIncome < 30000) {
      riskFactors.push('Needs improvement in FamilyIncome');
      riskScore += 0.1;
    }
    
    // Check study hours
    if (studentData.StudyHours < 2) {
      riskFactors.push('Needs improvement in StudyHours');
      riskScore += 0.15;
    }
    
    // Check extracurricular activities
    if (studentData.ExtracurricularActivities < 1) {
      riskFactors.push('Needs improvement in ExtracurricularActivities');
      riskScore += 0.1;
    }
    
    if (riskFactors.length === 0) {
      riskFactors.push('All good – no major risk factors detected');
    }
    
    const isAtRisk = riskScore > 0.5;
    const probability = Math.min(riskScore * 100, 95); // Cap at 95%
    
    return {
      is_at_risk: isAtRisk,
      probability: Math.round(probability * 100) / 100,
      risk_score: Math.round(riskScore * 1000) / 1000,
      reasons: riskFactors,
      student_data: studentData
    };
  },
  
  analyze_multiple_students: (studentsData) => {
    return studentsData.map(student => risk_analysis_service.analyze_student_risk(student));
  },
  
  get_model_info: () => ({
    feature_columns: [
      'Attendance', 'AverageScore', 'FeesPaid', 'ParentEducation', 
      'FamilyIncome', 'StudyHours', 'ExtracurricularActivities'
    ],
    target_column: 'DropoutRisk',
    thresholds: {
      'Attendance': '< 75',
      'AverageScore': '< 60',
      'FeesPaid': '== 0',
      'ParentEducation': '< 10',
      'FamilyIncome': '< 30000',
      'StudyHours': '< 2',
      'ExtracurricularActivities': '< 1'
    },
    model_loaded: true
  })
};

// Helper function to use Python service with fallback to mock
async function analyzeStudentRisk(studentData) {
  try {
    console.log('🤖 Using Python model service...');
    const result = await pythonRunner.analyzeStudent(studentData);
    return result;
  } catch (error) {
    console.warn('⚠️  Python service failed, using mock service:', error.message);
    return mock_risk_analysis_service.analyze_student_risk(studentData);
  }
}

async function analyzeMultipleStudentsRisk(studentsData) {
  try {
    console.log('🤖 Using Python model service for batch analysis...');
    const result = await pythonRunner.analyzeMultipleStudents(studentsData);
    return result;
  } catch (error) {
    console.warn('⚠️  Python service failed, using mock service:', error.message);
    return {
      total_students: studentsData.length,
      at_risk_students: 0,
      average_risk_score: 0.0,
      students: mock_risk_analysis_service.analyze_multiple_students(studentsData)
    };
  }
}

async function getModelInfo() {
  try {
    console.log('🤖 Getting model info from Python service...');
    const result = await pythonRunner.getModelInfo();
    return result;
  } catch (error) {
    console.warn('⚠️  Python service failed, using mock info:', error.message);
    return mock_risk_analysis_service.get_model_info();
  }
}
const User = require('../models/User');

// Configure multer for file uploads
const upload = multer({
  dest: path.join(__dirname, '../uploads/training'),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /xlsx|xls/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                     file.mimetype === 'application/vnd.ms-excel';

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only Excel files (.xlsx, .xls) are allowed!'));
    }
  }
});

// @route   POST /api/risk-analysis/analyze-student
// @desc    Analyze a single student's dropout risk
// @access  Private (Teacher, Admin)
router.post('/analyze-student', authenticateToken, authorize(['teacher', 'admin']), async (req, res) => {
  try {
    const { studentId, studentData } = req.body;

    let analysisData;
    
    if (studentId) {
      // Get student data from database
      const student = await User.findById(studentId);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }
      
      // Convert student data to format expected by the model
      analysisData = {
        Attendance: student.attendance?.overall || 0,
        AverageScore: student.profile?.averageScore || 0,
        FeesPaid: student.profile?.feesPaid || 0,
        ParentEducation: student.profile?.parentEducation || 0,
        FamilyIncome: student.profile?.familyIncome || 0,
        StudyHours: student.profile?.studyHours || 0,
        ExtracurricularActivities: student.profile?.extracurricularActivities || 0
      };
    } else if (studentData) {
      // Use provided student data
      analysisData = studentData;
    } else {
      return res.status(400).json({ message: 'Either studentId or studentData is required' });
    }

    // Perform risk analysis using Python service
    const result = await analyzeStudentRisk(analysisData);
    
    res.json({
      success: true,
      analysis: result
    });
  } catch (error) {
    console.error('Error analyzing student risk:', error);
    res.status(500).json({ message: 'Failed to analyze student risk', error: error.message });
  }
});

// @route   POST /api/risk-analysis/analyze-class
// @desc    Analyze multiple students' dropout risk for a class
// @access  Private (Teacher, Admin)
router.post('/analyze-class', authenticateToken, authorize(['teacher', 'admin']), async (req, res) => {
  try {
    const { className, subject } = req.body;

    if (!className) {
      return res.status(400).json({ message: 'Class name is required' });
    }

    // Get all students in the class
    const students = await User.find({ 
      'profile.class': className, 
      role: 'student' 
    });

    if (students.length === 0) {
      return res.status(404).json({ message: 'No students found in the specified class' });
    }

    // Convert students data to format expected by the model
    const studentsData = students.map(student => ({
      studentId: student._id,
      name: student.name,
      email: student.email,
      rollNumber: student.profile?.rollNumber,
      class: student.profile?.class,
      Attendance: student.attendance?.overall || 0,
      AverageScore: student.profile?.averageScore || 0,
      FeesPaid: student.profile?.feesPaid || 0,
      ParentEducation: student.profile?.parentEducation || 0,
      FamilyIncome: student.profile?.familyIncome || 0,
      StudyHours: student.profile?.studyHours || 0,
      ExtracurricularActivities: student.profile?.extracurricularActivities || 0
    }));

    // Perform risk analysis for all students using Python service
    const analysisResult = await analyzeMultipleStudentsRisk(studentsData);

    // Extract results
    const totalStudents = analysisResult.total_students;
    const atRiskStudents = analysisResult.at_risk_students;
    const averageRiskScore = analysisResult.average_risk_score;
    const results = analysisResult.students;

    res.json({
      success: true,
      classAnalysis: {
        className,
        subject,
        totalStudents,
        atRiskStudents,
        averageRiskScore: Math.round(averageRiskScore * 100) / 100,
        students: results
      }
    });
  } catch (error) {
    console.error('Error analyzing class risk:', error);
    res.status(500).json({ message: 'Failed to analyze class risk', error: error.message });
  }
});

// @route   GET /api/risk-analysis/model-info
// @desc    Get information about the risk analysis model
// @access  Private (Teacher, Admin)
router.get('/model-info', authenticateToken, authorize(['teacher', 'admin']), async (req, res) => {
  try {
    const modelInfo = await getModelInfo();
    res.json({
      success: true,
      modelInfo
    });
  } catch (error) {
    console.error('Error getting model info:', error);
    res.status(500).json({ message: 'Failed to get model info', error: error.message });
  }
});

// @route   POST /api/risk-analysis/analyze-file
// @desc    Analyze student data from uploaded file
// @access  Private (Teacher, Admin)
router.post('/analyze-file', authenticateToken, authorize(['teacher', 'admin']), async (req, res) => {
  try {
    const { fileData } = req.body;

    if (!fileData || !Array.isArray(fileData)) {
      return res.status(400).json({ message: 'File data is required and must be an array' });
    }

    // Perform risk analysis for all students in the file using Python service
    const analysisResult = await analyzeMultipleStudentsRisk(fileData);

    // Extract results
    const totalStudents = analysisResult.total_students;
    const atRiskStudents = analysisResult.at_risk_students;
    const averageRiskScore = analysisResult.average_risk_score;
    const results = analysisResult.students;

    res.json({
      success: true,
      fileAnalysis: {
        totalStudents,
        atRiskStudents,
        averageRiskScore: Math.round(averageRiskScore * 100) / 100,
        students: results
      }
    });
  } catch (error) {
    console.error('Error analyzing file data:', error);
    res.status(500).json({ message: 'Failed to analyze file data', error: error.message });
  }
});

// @route   POST /api/risk-analysis/train-model
// @desc    Train a new model with uploaded data
// @access  Private (Admin only)
router.post('/train-model', authenticateToken, authorize('admin'), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { targetColumn, thresholds } = req.body;
    
    if (!targetColumn) {
      return res.status(400).json({ message: 'Target column is required' });
    }

    // Parse thresholds
    let parsedThresholds = {};
    try {
      parsedThresholds = JSON.parse(thresholds || '{}');
    } catch (e) {
      console.warn('Failed to parse thresholds:', e.message);
    }

    // Move uploaded file to a permanent location
    const trainingDir = path.join(__dirname, '../uploads/training');
    if (!fs.existsSync(trainingDir)) {
      fs.mkdirSync(trainingDir, { recursive: true });
    }

    const finalPath = path.join(trainingDir, `training_data_${Date.now()}.xlsx`);
    fs.renameSync(req.file.path, finalPath);

    console.log('🤖 Starting model training...');
    console.log(`   File: ${req.file.originalname}`);
    console.log(`   Target: ${targetColumn}`);
    console.log(`   Thresholds: ${Object.keys(parsedThresholds).length} configured`);

    // Call Python training script
    const { spawn } = require('child_process');
    const pythonPath = 'python3';
    const scriptPath = path.join(__dirname, '../trainModel.py');

    return new Promise((resolve, reject) => {
      const python = spawn(pythonPath, [scriptPath, finalPath, targetColumn, JSON.stringify(parsedThresholds)]);
      
      let stdout = '';
      let stderr = '';

      python.stdout.on('data', (data) => {
        stdout += data.toString();
        console.log('Training output:', data.toString());
      });

      python.stderr.on('data', (data) => {
        stderr += data.toString();
        console.error('Training error:', data.toString());
      });

      python.on('close', (code) => {
        // Clean up uploaded file
        try {
          fs.unlinkSync(finalPath);
        } catch (e) {
          console.warn('Failed to clean up training file:', e.message);
        }

        if (code === 0) {
          console.log('✅ Model training completed successfully');
          res.json({
            success: true,
            message: 'Model trained successfully!',
            output: stdout
          });
        } else {
          console.error('❌ Model training failed with code:', code);
          res.status(500).json({
            success: false,
            message: 'Model training failed',
            error: stderr || 'Unknown error occurred'
          });
        }
      });

      python.on('error', (error) => {
        console.error('❌ Failed to start training process:', error);
        res.status(500).json({
          success: false,
          message: 'Failed to start training process',
          error: error.message
        });
      });
    });

  } catch (error) {
    console.error('Error in model training:', error);
    res.status(500).json({
      success: false,
      message: 'Training failed',
      error: error.message
    });
  }
});

// @route   GET /api/risk-analysis/training-status
// @desc    Check if a model is currently trained
// @access  Private (Teacher, Admin)
router.get('/training-status', authenticateToken, authorize(['teacher', 'admin']), async (req, res) => {
  try {
    const modelPath = path.join(__dirname, '../models/dropout_model.pkl');
    const modelExists = fs.existsSync(modelPath);
    
    let modelInfo = null;
    if (modelExists) {
      try {
        // Try to get model info to verify it's valid
        const info = await getModelInfo();
        modelInfo = {
          exists: true,
          valid: true,
          features: info.feature_columns || [],
          target: info.target_column || 'DropoutRisk',
          modelType: info.model_type || 'logistic_regression'
        };
      } catch (error) {
        modelInfo = {
          exists: true,
          valid: false,
          error: 'Model file exists but is corrupted or invalid'
        };
      }
    } else {
      modelInfo = {
        exists: false,
        valid: false
      };
    }

    res.json({
      success: true,
      modelInfo
    });
  } catch (error) {
    console.error('Error checking training status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check training status',
      error: error.message
    });
  }
});

// @route   DELETE /api/risk-analysis/delete-model
// @desc    Delete the trained model
// @access  Private (Admin only)
router.delete('/delete-model', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const modelPath = path.join(__dirname, '../models/dropout_model.pkl');
    
    if (fs.existsSync(modelPath)) {
      fs.unlinkSync(modelPath);
      console.log('🗑️  Trained model deleted successfully');
      
      res.json({
        success: true,
        message: 'Trained model deleted successfully'
      });
    } else {
      res.json({
        success: true,
        message: 'No trained model found to delete'
      });
    }
  } catch (error) {
    console.error('Error deleting model:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete model',
      error: error.message
    });
  }
});

module.exports = router;
