import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { AlertTriangle, CheckCircle, XCircle, Loader2 } from 'lucide-react'

interface RiskAnalysisResult {
  is_at_risk: boolean
  probability: number
  risk_score: number
  reasons: string[]
  student_data: any
}

interface RiskAnalysisModalProps {
  isOpen: boolean
  onClose: () => void
  onAnalyze: (studentData: any) => Promise<RiskAnalysisResult>
  isLoading?: boolean
}

export default function RiskAnalysisModal({ 
  isOpen, 
  onClose, 
  onAnalyze, 
  isLoading = false 
}: RiskAnalysisModalProps) {
  const [studentData, setStudentData] = useState({
    Attendance: '',
    AverageScore: '',
    FeesPaid: '',
    ParentEducation: '',
    FamilyIncome: '',
    StudyHours: '',
    ExtracurricularActivities: ''
  })
  
  const [result, setResult] = useState<RiskAnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    setStudentData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleAnalyze = async () => {
    setIsAnalyzing(true)
    try {
      // Convert string inputs to numbers
      const numericData = Object.fromEntries(
        Object.entries(studentData).map(([key, value]) => [key, parseFloat(value) || 0])
      )
      
      const analysisResult = await onAnalyze(numericData)
      setResult(analysisResult)
    } catch (error) {
      console.error('Error analyzing student:', error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleClose = () => {
    setResult(null)
    setStudentData({
      Attendance: '',
      AverageScore: '',
      FeesPaid: '',
      ParentEducation: '',
      FamilyIncome: '',
      StudyHours: '',
      ExtracurricularActivities: ''
    })
    onClose()
  }

  const getRiskColor = (isAtRisk: boolean) => {
    return isAtRisk ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
  }

  const getRiskIcon = (isAtRisk: boolean) => {
    return isAtRisk ? (
      <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
    ) : (
      <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Student Risk Analysis</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Input Form */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="attendance">Attendance (%)</Label>
              <Input
                id="attendance"
                type="number"
                min="0"
                max="100"
                value={studentData.Attendance}
                onChange={(e) => handleInputChange('Attendance', e.target.value)}
                placeholder="e.g., 85"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="averageScore">Average Score</Label>
              <Input
                id="averageScore"
                type="number"
                min="0"
                max="100"
                value={studentData.AverageScore}
                onChange={(e) => handleInputChange('AverageScore', e.target.value)}
                placeholder="e.g., 75"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="feesPaid">Fees Paid (₹)</Label>
              <Input
                id="feesPaid"
                type="number"
                min="0"
                value={studentData.FeesPaid}
                onChange={(e) => handleInputChange('FeesPaid', e.target.value)}
                placeholder="e.g., 50000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="parentEducation">Parent Education (Years)</Label>
              <Input
                id="parentEducation"
                type="number"
                min="0"
                max="20"
                value={studentData.ParentEducation}
                onChange={(e) => handleInputChange('ParentEducation', e.target.value)}
                placeholder="e.g., 12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="familyIncome">Family Income (₹)</Label>
              <Input
                id="familyIncome"
                type="number"
                min="0"
                value={studentData.FamilyIncome}
                onChange={(e) => handleInputChange('FamilyIncome', e.target.value)}
                placeholder="e.g., 500000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="studyHours">Study Hours (per day)</Label>
              <Input
                id="studyHours"
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={studentData.StudyHours}
                onChange={(e) => handleInputChange('StudyHours', e.target.value)}
                placeholder="e.g., 4"
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="extracurricular">Extracurricular Activities</Label>
              <Input
                id="extracurricular"
                type="number"
                min="0"
                value={studentData.ExtracurricularActivities}
                onChange={(e) => handleInputChange('ExtracurricularActivities', e.target.value)}
                placeholder="e.g., 2"
              />
            </div>
          </div>

          {/* Analyze Button */}
          <div className="flex justify-center">
            <Button 
              onClick={handleAnalyze} 
              disabled={isAnalyzing || isLoading}
              className="w-full max-w-xs"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Analyze Risk'
              )}
            </Button>
          </div>

          {/* Results */}
          {result && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  {getRiskIcon(result.is_at_risk)}
                  <span className={getRiskColor(result.is_at_risk)}>
                    {result.is_at_risk ? 'At Risk' : 'Low Risk'}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Risk Probability</Label>
                    <div className="text-2xl font-bold text-primary">
                      {result.probability}%
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Risk Score</Label>
                    <div className="text-2xl font-bold text-muted-foreground">
                      {result.risk_score.toFixed(3)}
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Risk Factors</Label>
                  <div className="mt-2 space-y-2">
                    {result.reasons.map((reason, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        {result.is_at_risk ? (
                          <XCircle className="h-4 w-4 text-red-500" />
                        ) : (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        )}
                        <span className="text-sm">{reason}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <Badge 
                    variant={result.is_at_risk ? "destructive" : "default"}
                    className="w-full justify-center py-2"
                  >
                    {result.is_at_risk 
                      ? 'Student requires immediate attention' 
                      : 'Student is performing well'
                    }
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
