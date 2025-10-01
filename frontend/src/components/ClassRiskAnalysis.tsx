import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { AlertTriangle, Users, Loader2 } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { riskAnalysisAPI } from '../lib/api'

interface ClassRiskAnalysisProps {
  className: string
  subject?: string
}

interface StudentRiskResult {
  studentId: string
  name: string
  email: string
  rollNumber?: string
  class?: string
  is_at_risk: boolean
  probability: number
  risk_score: number
  reasons: string[]
}

interface ClassAnalysisResult {
  className: string
  subject?: string
  totalStudents: number
  atRiskStudents: number
  averageRiskScore: number
  students: StudentRiskResult[]
}

export default function ClassRiskAnalysis({ className, subject }: ClassRiskAnalysisProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const { data: analysisResult, isLoading, refetch } = useQuery<ClassAnalysisResult>({
    queryKey: ['class-risk-analysis', className, subject],
    queryFn: async () => {
      const response = await riskAnalysisAPI.analyzeClass({ className, subject })
      return response.data.classAnalysis
    },
    enabled: false // Only run when manually triggered
  })

  const handleAnalyze = async () => {
    setIsAnalyzing(true)
    try {
      await refetch()
    } finally {
      setIsAnalyzing(false)
    }
  }


  const getRiskBadgeVariant = (isAtRisk: boolean) => {
    return isAtRisk ? 'destructive' : 'default'
  }

  if (isLoading || isAnalyzing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Analyzing Class Risk...</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Processing student data...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>Class Risk Analysis - {className}</span>
            {subject && <Badge variant="outline">{subject}</Badge>}
          </div>
          <Button 
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            size="sm"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analyzing
              </>
            ) : (
              'Analyze Class'
            )}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!analysisResult ? (
          <div className="text-center py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-4">
              Click "Analyze Class" to perform risk analysis on all students in {className}
            </p>
            <p className="text-sm text-muted-foreground">
              This will analyze each student's risk factors and provide recommendations
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Class Summary */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <div className="text-2xl font-bold text-primary">
                  {analysisResult.totalStudents}
                </div>
                <div className="text-sm text-muted-foreground">Total Students</div>
              </div>
              <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {analysisResult.atRiskStudents}
                </div>
                <div className="text-sm text-muted-foreground">At Risk</div>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <div className="text-2xl font-bold text-primary">
                  {analysisResult.averageRiskScore.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">Avg Risk Score</div>
              </div>
            </div>

            {/* Risk Distribution */}
            <div className="space-y-2">
              <h4 className="font-medium">Risk Distribution</h4>
              <div className="flex space-x-2">
                <Badge variant="destructive">
                  High Risk: {analysisResult.students.filter(s => s.probability >= 70).length}
                </Badge>
                <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                  Medium Risk: {analysisResult.students.filter(s => s.probability >= 40 && s.probability < 70).length}
                </Badge>
                <Badge variant="default">
                  Low Risk: {analysisResult.students.filter(s => s.probability < 40).length}
                </Badge>
              </div>
            </div>

            {/* Students List */}
            <div className="space-y-3">
              <h4 className="font-medium">Student Analysis</h4>
              <div className="max-h-96 overflow-y-auto space-y-2">
                {analysisResult.students.map((student) => (
                  <div 
                    key={student.studentId} 
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{student.name}</span>
                        {student.rollNumber && (
                          <Badge variant="outline" className="text-xs">
                            {student.rollNumber}
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Risk: {student.probability}% | Score: {student.risk_score.toFixed(3)}
                      </div>
                      {student.reasons.length > 0 && (
                        <div className="text-xs text-muted-foreground mt-1">
                          {student.reasons.slice(0, 2).join(', ')}
                          {student.reasons.length > 2 && ` +${student.reasons.length - 2} more`}
                        </div>
                      )}
                    </div>
                    <Badge 
                      variant={getRiskBadgeVariant(student.is_at_risk)}
                      className="ml-2"
                    >
                      {student.is_at_risk ? 'At Risk' : 'Low Risk'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            {analysisResult.atRiskStudents > 0 && (
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <div className="flex items-start space-x-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-yellow-800 dark:text-yellow-200">
                      Recommendations
                    </h4>
                    <ul className="text-sm text-yellow-700 dark:text-yellow-300 mt-1 space-y-1">
                      <li>• {analysisResult.atRiskStudents} students require immediate attention</li>
                      <li>• Consider additional support programs for at-risk students</li>
                      <li>• Schedule parent-teacher meetings for high-risk cases</li>
                      <li>• Monitor attendance and academic performance closely</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
