const { spawn } = require('child_process');
const path = require('path');

class PythonRunner {
  constructor() {
    this.pythonPath = 'python3'; // Try python3 first, fallback to python
    this.modelServicePath = path.join(__dirname, 'modelService.py');
  }

  async runPythonScript(scriptPath, args = []) {
    return new Promise((resolve, reject) => {
      const python = spawn(this.pythonPath, [scriptPath, ...args]);
      
      let stdout = '';
      let stderr = '';

      python.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      python.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      python.on('close', (code) => {
        if (code === 0) {
          try {
            // Try to parse JSON output
            const result = JSON.parse(stdout);
            resolve(result);
          } catch (e) {
            // If not JSON, return the raw output
            resolve({ output: stdout, success: true });
          }
        } else {
          reject(new Error(`Python script failed with code ${code}: ${stderr}`));
        }
      });

      python.on('error', (error) => {
        reject(new Error(`Failed to start Python process: ${error.message}`));
      });
    });
  }

  async analyzeStudent(studentData) {
    try {
      const scriptPath = path.join(__dirname, 'analyzeStudent.py');
      const result = await this.runPythonScript(scriptPath, [JSON.stringify(studentData)]);
      return result;
    } catch (error) {
      console.error('Error running Python analysis:', error);
      throw error;
    }
  }

  async analyzeMultipleStudents(studentsData) {
    try {
      const scriptPath = path.join(__dirname, 'analyzeMultipleStudents.py');
      const result = await this.runPythonScript(scriptPath, [JSON.stringify(studentsData)]);
      return result;
    } catch (error) {
      console.error('Error running Python batch analysis:', error);
      throw error;
    }
  }

  async getModelInfo() {
    try {
      const scriptPath = path.join(__dirname, 'getModelInfo.py');
      const result = await this.runPythonScript(scriptPath);
      return result;
    } catch (error) {
      console.error('Error getting model info:', error);
      throw error;
    }
  }
}

module.exports = new PythonRunner();
