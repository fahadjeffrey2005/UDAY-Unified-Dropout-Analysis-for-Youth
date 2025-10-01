import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Progress } from './ui/progress'
import { 
  Brain, 
  Users, 
  AlertTriangle, 
  CheckCircle, 
  Loader2,
  TrendingUp,
  BarChart3
} from 'lucide-react'
import { riskAnalysisAPI } from '../lib/api'

interface ClassRiskAnalysisModalProps {
  isOpen: boolean
  onClose: () => void
  className: string
  subject?: string
}

interface StudentRiskData {
  studentId: string
  studentName: string
  is_at_risk: boolean
  probability: number
  risk_score: number
  reasons: string[]
}

interface ClassAnalysisResult {
  total_students: number
  at_risk_students: number
  average_risk_score: number
  students: StudentRiskData[]
}

export default function ClassRiskAnalysisModal({ 
  isOpen, 
  onClose, 
  className,
  subject = "Mathematics"
}: ClassRiskAnalysisModalProps) {
  const [analysisResult, setAnalysisResult] = useState<ClassAnalysisResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      analyzeClass()
    }
  }, [isOpen, className, subject]) // eslint-disable-line react-hooks/exhaustive-deps

  const analyzeClass = async () => {
    try {
      setIsLoading(true)
      setError('')
      
      const response = await riskAnalysisAPI.analyzeClass({
        className,
        subject
      })
      
      setAnalysisResult(response.data.classAnalysis)
    } catch (error) {
      console.error('Error analyzing class risk:', error)
      setError('Failed to analyze class risk. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const getRiskLevel = (probability: number) => {
    if (probability >= 70) return { level: 'High', color: 'bg-red-100 text-red-800 border-red-200' }
    if (probability >= 40) return { level: 'Medium', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' }
    return { level: 'Low', color: 'bg-green-100 text-green-800 border-green-200' }
  }

  const getRiskPercentage = () => {
    if (!analysisResult) return 0
    return Math.round((analysisResult.at_risk_students / analysisResult.total_students) * 100)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Brain className="h-6 w-6 text-primary" />
            <span>Risk Analysis - {className}</span>
          </DialogTitle>
        </DialogHeader>

        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin mr-2" />
            <span>Analyzing class risk...</span>
          </div>
        )}

        {error && (
          <Card className="border-red-200 bg-red-50 dark:bg-red-900/20">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2 text-red-700 dark:text-red-300">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm">{error}</span>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={analyzeClass}
                className="mt-2"
              >
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}

        {analysisResult && !isLoading && (
          <div className="space-y-6">
            {/* Class Overview */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analysisResult.total_students}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">At Risk Students</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{analysisResult.at_risk_students}</div>
                  <p className="text-xs text-muted-foreground">
                    {getRiskPercentage()}% of class
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Risk Score</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {(analysisResult.average_risk_score * 100).toFixed(1)}%
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Risk Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5" />
                  <span>Risk Distribution</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['High', 'Medium', 'Low'].map((level) => {
                    const count = analysisResult.students.filter(student => {
                      const risk = getRiskLevel(student.probability)
                      return risk.level === level
                    }).length
                    
                    const percentage = analysisResult.total_students > 0 
                      ? (count / analysisResult.total_students) * 100 
                      : 0

                    return (
                      <div key={level} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">{level} Risk</span>
                          <span>{count} students ({percentage.toFixed(1)}%)</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Student List */}
            <Card>
              <CardHeader>
                <CardTitle>Student Risk Analysis</CardTitle>
                <CardDescription>
                  Individual risk assessment for each student in {className}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysisResult.students.map((student) => {
                    const risk = getRiskLevel(student.probability)
                    return (
                      <div key={student.studentId} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <h4 className="font-medium">{student.studentName}</h4>
                            <Badge className={risk.color}>
                              {risk.level} Risk
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {student.probability.toFixed(1)}% probability
                            </span>
                          </div>
                          {student.reasons.length > 0 && (
                            <div className="mt-2">
                              <p className="text-sm text-muted-foreground mb-1">Risk Factors:</p>
                              <div className="flex flex-wrap gap-1">
                                {student.reasons.map((reason, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {reason}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          {student.is_at_risk ? (
                            <AlertTriangle className="h-5 w-5 text-red-500" />
                          ) : (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="flex justify-end space-x-2 pt-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {analysisResult && (
            <Button onClick={analyzeClass} variant="outline">
              <BarChart3 className="h-4 w-4 mr-2" />
              Refresh Analysis
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
