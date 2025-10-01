import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog'
import { Button } from './ui/button'
import { 
  User
} from 'lucide-react'
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'

interface Student {
  id: string
  name: string
  rollNumber: string
  email: string
  riskLevel: 'low' | 'medium' | 'high'
  riskScore: number
  attendance: number
  averageScore: number
  lastUpdated: string
}

interface PerformanceData {
  month: string
  attendance: number
  score: number
  assignments: number
  participation: number
}

interface RiskReport {
  overallRisk: string
  riskScore: number
  factors: {
    attendance: { score: number; impact: string; description: string }
    academic: { score: number; impact: string; description: string }
    behavior: { score: number; impact: string; description: string }
    engagement: { score: number; impact: string; description: string }
  }
  recommendations: string[]
  lastAssessment: string
}

interface StudentDetailModalProps {
  isOpen: boolean
  onClose: () => void
  student: Student
  className: string
  subject: string
}

const StudentDetailModal: React.FC<StudentDetailModalProps> = ({
  isOpen,
  onClose,
  student,
  className,
  subject
}) => {
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([])
  const [riskReport, setRiskReport] = useState<RiskReport | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (isOpen) {
      // Simulate loading performance data and risk report
      setIsLoading(true)
      
      // Mock performance data for the last 6 months
      const mockPerformanceData: PerformanceData[] = [
        { month: 'Jul', attendance: 85, score: 78, assignments: 8, participation: 75 },
        { month: 'Aug', attendance: 88, score: 82, assignments: 7, participation: 80 },
        { month: 'Sep', attendance: 92, score: 85, assignments: 9, participation: 85 },
        { month: 'Oct', attendance: 78, score: 72, assignments: 6, participation: 70 },
        { month: 'Nov', attendance: 85, score: 80, assignments: 8, participation: 78 },
        { month: 'Dec', attendance: 90, score: 88, assignments: 9, participation: 88 }
      ]

      // Mock risk report
      const mockRiskReport: RiskReport = {
        overallRisk: student.riskLevel,
        riskScore: student.riskScore,
        factors: {
          attendance: {
            score: student.attendance,
            impact: student.attendance < 80 ? 'High' : student.attendance < 90 ? 'Medium' : 'Low',
            description: student.attendance < 80 
              ? 'Attendance below 80% indicates potential disengagement'
              : student.attendance < 90 
              ? 'Attendance is acceptable but could be improved'
              : 'Excellent attendance record'
          },
          academic: {
            score: student.averageScore,
            impact: student.averageScore < 70 ? 'High' : student.averageScore < 85 ? 'Medium' : 'Low',
            description: student.averageScore < 70 
              ? 'Academic performance below expected standards'
              : student.averageScore < 85 
              ? 'Academic performance is satisfactory'
              : 'Strong academic performance'
          },
          behavior: {
            score: 85,
            impact: 'Low',
            description: 'Good classroom behavior and participation'
          },
          engagement: {
            score: 78,
            impact: 'Medium',
            description: 'Moderate engagement in class activities'
          }
        },
        recommendations: [
          student.attendance < 80 ? 'Improve attendance through regular check-ins' : 'Maintain current attendance level',
          student.averageScore < 70 ? 'Provide additional academic support and tutoring' : 'Continue current academic performance',
          'Encourage more active participation in class discussions',
          'Schedule regular progress reviews with parents/guardians'
        ],
        lastAssessment: new Date().toISOString().split('T')[0]
      }

      setTimeout(() => {
        setPerformanceData(mockPerformanceData)
        setRiskReport(mockRiskReport)
        setIsLoading(false)
      }, 1000)
    }
  }, [isOpen, student])

  const getRiskColor = (riskLevel: string, riskScore: number) => {
    if (riskLevel === 'low') return '#10b981'
    if (riskLevel === 'medium') return '#f59e0b'
    if (riskLevel === 'high') return '#ef4444'
    
    if (riskScore <= 30) return '#10b981'
    if (riskScore <= 70) return '#f59e0b'
    return '#ef4444'
  }


  if (isLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Loading Student Details...</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <User className="h-5 w-5" />
            <span>{student.name} - {className}</span>
          </DialogTitle>
          <DialogDescription>
            Detailed performance analysis and risk assessment
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto max-h-[calc(90vh-120px)] space-y-6">
          {/* Student Overview */}
          <div className="flex justify-center space-x-12 py-6 border-b border-gray-100 dark:border-gray-800">
            <div className="text-center">
              <div className="text-3xl font-bold" style={{ color: getRiskColor(student.riskLevel, student.riskScore) }}>
                {student.riskScore}%
              </div>
              <div className="text-sm text-gray-500">Risk Score</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">{student.attendance}%</div>
              <div className="text-sm text-gray-500">Attendance</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">{student.averageScore}%</div>
              <div className="text-sm text-gray-500">Average Score</div>
            </div>
          </div>

          {/* Performance History Chart */}
          <div className="space-y-4">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Performance History</h3>
              <p className="text-sm text-gray-500">Last 6 months</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="month" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="attendance"
                    stackId="1"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.3}
                    name="Attendance %"
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stackId="2"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.3}
                    name="Score %"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Risk Assessment Report */}
          {riskReport && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Risk Assessment</h3>
              </div>
              
              {/* Risk Factors */}
              <div className="space-y-3">
                {Object.entries(riskReport.factors).map(([key, factor]) => (
                  <div key={key} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium capitalize text-gray-900 dark:text-gray-100">{key}</h4>
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{factor.score}%</span>
                      </div>
                      <div className="text-sm text-gray-500">{factor.description}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recommendations */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900 dark:text-gray-100">Recommendations</h4>
                <div className="space-y-2">
                  {riskReport.recommendations.map((recommendation, index) => (
                    <div key={index} className="flex items-start space-x-3 text-sm text-gray-600 dark:text-gray-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-2 flex-shrink-0" />
                      <span>{recommendation}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default StudentDetailModal
