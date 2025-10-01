import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Progress } from './ui/progress'
import { 
  FileSpreadsheet, 
  Brain, 
  CheckCircle, 
  AlertCircle, 
  Loader2,
  X,
  Plus
} from 'lucide-react'

interface ModelTrainingModalProps {
  isOpen: boolean
  onClose: () => void
  onTrainingComplete: (success: boolean, message: string) => void
}

interface Threshold {
  feature: string
  condition: string
}

export default function ModelTrainingModal({ 
  isOpen, 
  onClose, 
  onTrainingComplete 
}: ModelTrainingModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [targetColumn, setTargetColumn] = useState('DropoutRisk')
  const [thresholds, setThresholds] = useState<Threshold[]>([])
  const [isTraining, setIsTraining] = useState(false)
  const [trainingProgress, setTrainingProgress] = useState(0)
  const [trainingStatus, setTrainingStatus] = useState('')
  const [error, setError] = useState('')

  const defaultFeatures = [
    'Attendance', 'AverageScore', 'FeesPaid', 'ParentEducation', 
    'FamilyIncome', 'StudyHours', 'ExtracurricularActivities'
  ]

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
          file.type === 'application/vnd.ms-excel') {
        setSelectedFile(file)
        setError('')
        // Initialize thresholds for default features
        setThresholds(defaultFeatures.map(feature => ({
          feature,
          condition: getDefaultThreshold(feature)
        })))
      } else {
        setError('Please select a valid Excel file (.xlsx or .xls)')
      }
    }
  }

  const getDefaultThreshold = (feature: string): string => {
    const defaults: { [key: string]: string } = {
      'Attendance': '< 75',
      'AverageScore': '< 60',
      'FeesPaid': '== 0',
      'ParentEducation': '< 10',
      'FamilyIncome': '< 30000',
      'StudyHours': '< 2',
      'ExtracurricularActivities': '< 1'
    }
    return defaults[feature] || ''
  }

  const updateThreshold = (index: number, condition: string) => {
    const newThresholds = [...thresholds]
    newThresholds[index].condition = condition
    setThresholds(newThresholds)
  }

  const addThreshold = () => {
    setThresholds([...thresholds, { feature: '', condition: '' }])
  }

  const removeThreshold = (index: number) => {
    setThresholds(thresholds.filter((_, i) => i !== index))
  }

  const handleTraining = async () => {
    if (!selectedFile) {
      setError('Please select a file first')
      return
    }

    setIsTraining(true)
    setTrainingProgress(0)
    setError('')

    try {
      // Simulate training progress
      const progressInterval = setInterval(() => {
        setTrainingProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return prev
          }
          return prev + Math.random() * 10
        })
      }, 500)

      setTrainingStatus('Uploading file...')
      setTrainingProgress(10)

      // Create FormData
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('targetColumn', targetColumn)
      formData.append('thresholds', JSON.stringify(thresholds))

      setTrainingStatus('Training model...')
      setTrainingProgress(30)

      // Call training API
      const response = await fetch('/api/risk-analysis/train-model', {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      setTrainingProgress(70)

      if (!response.ok) {
        throw new Error('Training failed')
      }

      await response.json()
      
      setTrainingProgress(100)
      setTrainingStatus('Training completed successfully!')
      
      clearInterval(progressInterval)
      
      setTimeout(() => {
        setIsTraining(false)
        onTrainingComplete(true, 'Model trained successfully!')
        handleClose()
      }, 2000)

    } catch (error) {
      console.error('Training error:', error)
      setError('Training failed. Please check your file and try again.')
      setIsTraining(false)
      setTrainingProgress(0)
      setTrainingStatus('')
    }
  }

  const handleClose = () => {
    if (!isTraining) {
      setSelectedFile(null)
      setTargetColumn('DropoutRisk')
      setThresholds([])
      setTrainingProgress(0)
      setTrainingStatus('')
      setError('')
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Brain className="h-6 w-6 text-primary" />
            <span>Train Risk Analysis Model</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* File Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileSpreadsheet className="h-5 w-5" />
                <span>Upload Training Data</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file-upload">Excel File (.xlsx or .xls)</Label>
                <Input
                  id="file-upload"
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileSelect}
                  disabled={isTraining}
                />
                {selectedFile && (
                  <div className="flex items-center space-x-2 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-700 dark:text-green-300">
                      {selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="target-column">Target Column Name</Label>
                <Input
                  id="target-column"
                  value={targetColumn}
                  onChange={(e) => setTargetColumn(e.target.value)}
                  placeholder="DropoutRisk"
                  disabled={isTraining}
                />
                <p className="text-xs text-muted-foreground">
                  The column that indicates if a student is at risk (0 = not at risk, 1 = at risk)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Thresholds Section */}
          {selectedFile && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Risk Thresholds</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addThreshold}
                    disabled={isTraining}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Threshold
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {thresholds.map((threshold, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className="flex-1">
                        <Label className="text-sm font-medium">{threshold.feature}</Label>
                        <Input
                          value={threshold.condition}
                          onChange={(e) => updateThreshold(index, e.target.value)}
                          placeholder="e.g., < 75"
                          disabled={isTraining}
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeThreshold(index)}
                        disabled={isTraining}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Set conditions for when a student is considered at risk for each feature. 
                  Examples: "&lt; 75", "== 0", "&gt;= 60"
                </p>
              </CardContent>
            </Card>
          )}

          {/* Training Progress */}
          {isTraining && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Training Model</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{trainingStatus}</span>
                    <span>{Math.round(trainingProgress)}%</span>
                  </div>
                  <Progress value={trainingProgress} className="w-full" />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error Display */}
          {error && (
            <Card className="border-red-200 bg-red-50 dark:bg-red-900/20">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2 text-red-700 dark:text-red-300">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">{error}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isTraining}
            >
              Cancel
            </Button>
            <Button
              onClick={handleTraining}
              disabled={!selectedFile || isTraining}
              className="min-w-[120px]"
            >
              {isTraining ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Training...
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  Train Model
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
