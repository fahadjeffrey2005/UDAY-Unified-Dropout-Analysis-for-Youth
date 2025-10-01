import React, { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  GraduationCap, 
  Calendar,
  Bell,
  BookOpen,
  Award,
  Clock,
  Users,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  UserCheck,
  CheckSquare,
  Eye
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Progress } from '../components/ui/progress'
import { dashboardAPI, attendanceAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import { formatDate } from '../lib/utils'
import { PieChart, Pie, Cell, ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'

// Mock data for the dashboard
const mockData = {
  riskDistribution: [
    { name: 'High Risk', value: 15, color: '#ef4444' },
    { name: 'Medium Risk', value: 35, color: '#f59e0b' },
    { name: 'Low Risk', value: 50, color: '#10b981' }
  ],
  attendanceVsScore: [
    { attendance: 85, score: 78, subject: 'Mathematics' },
    { attendance: 92, score: 85, subject: 'Physics' },
    { attendance: 78, score: 72, subject: 'Chemistry' },
    { attendance: 95, score: 88, subject: 'English' },
    { attendance: 88, score: 82, subject: 'Computer Science' },
    { attendance: 75, score: 70, subject: 'Biology' },
    { attendance: 90, score: 86, subject: 'History' },
    { attendance: 82, score: 79, subject: 'Geography' }
  ],
  stats: {
    totalStudents: 1250,
    highRisk: 15,
    feesOverdue: 8
  },
  subjects: [
    { name: 'Mathematics', attendance: 85, totalClasses: 40, attended: 34, teacher: 'Dr. Smith' },
    { name: 'Physics', attendance: 92, totalClasses: 35, attended: 32, teacher: 'Prof. Johnson' },
    { name: 'Chemistry', attendance: 78, totalClasses: 38, attended: 30, teacher: 'Dr. Brown' },
    { name: 'English', attendance: 95, totalClasses: 30, attended: 28, teacher: 'Ms. Davis' },
    { name: 'Computer Science', attendance: 88, totalClasses: 32, attended: 28, teacher: 'Mr. Wilson' },
    { name: 'Biology', attendance: 75, totalClasses: 36, attended: 27, teacher: 'Dr. Miller' }
  ],
  mentorSuggestions: [
    {
      id: 1,
      title: 'Improve Chemistry Attendance',
      description: 'Your Chemistry attendance is below 80%. Consider attending extra help sessions.',
      priority: 'high',
      date: '2024-01-15',
      mentor: 'Dr. Sarah Wilson'
    },
    {
      id: 2,
      title: 'Focus on Mathematics Practice',
      description: 'Regular practice sessions recommended to improve your Mathematics scores.',
      priority: 'medium',
      date: '2024-01-14',
      mentor: 'Dr. Sarah Wilson'
    },
    {
      id: 3,
      title: 'Excellent English Performance',
      description: 'Keep up the great work in English! Consider helping classmates.',
      priority: 'low',
      date: '2024-01-13',
      mentor: 'Dr. Sarah Wilson'
    }
  ]
}

export default function StudentDashboard() {
  const { user } = useAuthStore()
  const [notifications, setNotifications] = useState([])
  const [showAttendanceDetails, setShowAttendanceDetails] = useState(false)

  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: () => dashboardAPI.getStudentDashboard(),
    select: (response: any) => response.data
  })

  const { data: notificationsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => dashboardAPI.getNotifications(),
    select: (response: any) => response.data.notifications
  })

  useEffect(() => {
    if (notificationsData) {
      setNotifications(notificationsData)
    }
  }, [notificationsData])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to load dashboard data</p>
      </div>
    )
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400'
      case 'medium':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'low':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400'
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Student Dashboard
          </h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.name}! Here's your academic overview and performance insights.
          </p>
        </div>
        <Button variant="outline" onClick={() => setShowAttendanceDetails(!showAttendanceDetails)}>
          <Eye className="h-4 w-4 mr-2" />
          View Attendance
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockData.stats.totalStudents.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              In your institution
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Risk Students</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{mockData.stats.highRisk}</div>
            <p className="text-xs text-muted-foreground">
              Need immediate attention
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fees Overdue</CardTitle>
            <DollarSign className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{mockData.stats.feesOverdue}</div>
            <p className="text-xs text-muted-foreground">
              Students with pending fees
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Risk Distribution Donut Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
            <CardDescription>Student risk assessment overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mockData.riskDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {mockData.riskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => [`${value}%`, 'Percentage']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {mockData.riskDistribution.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span>{item.name}</span>
                  </div>
                  <span className="font-medium">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Attendance vs Score Scatter Plot */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance vs Average Score</CardTitle>
            <CardDescription>Performance correlation analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart data={mockData.attendanceVsScore}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    type="number" 
                    dataKey="attendance" 
                    name="Attendance %"
                    domain={[70, 100]}
                    label={{ value: 'Attendance %', position: 'insideBottom', offset: -5 }}
                  />
                  <YAxis 
                    type="number" 
                    dataKey="score" 
                    name="Average Score"
                    domain={[65, 95]}
                    label={{ value: 'Average Score', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }}
                    formatter={(value: any, name: any, props: any) => [
                      `${value}%`, 
                      name === 'attendance' ? 'Attendance' : 'Score',
                      `Subject: ${props.payload.subject}`
                    ]}
                  />
                  <Scatter 
                    dataKey="score" 
                    fill="#3b82f6" 
                    r={6}
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subjects with Attendance Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Subject Attendance Progress</CardTitle>
          <CardDescription>Your attendance performance across all subjects</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockData.subjects.map((subject, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{subject.name}</p>
                      <p className="text-sm text-muted-foreground">Prof. {subject.teacher}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{subject.attendance}%</p>
                    <p className="text-sm text-muted-foreground">
                      {subject.attended}/{subject.totalClasses} classes
                    </p>
                  </div>
                </div>
                <Progress value={subject.attendance} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Mentor Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <UserCheck className="h-5 w-5" />
            <span>Mentor Suggestions</span>
          </CardTitle>
          <CardDescription>Personalized recommendations from your academic mentor</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockData.mentorSuggestions.map((suggestion) => (
              <div key={suggestion.id} className="p-4 rounded-lg border space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium">{suggestion.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {suggestion.description}
                    </p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`ml-2 ${getPriorityColor(suggestion.priority)}`}
                  >
                    {suggestion.priority}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <UserCheck className="h-3 w-3" />
                    <span>{suggestion.mentor}</span>
                  </div>
                  <span>{formatDate(suggestion.date)}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Attendance Details Section */}
      {showAttendanceDetails && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckSquare className="h-5 w-5" />
              <span>Attendance Details</span>
            </CardTitle>
            <CardDescription>Your detailed attendance record across all subjects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockData.subjects.map((subject, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium">{subject.name}</h4>
                      <p className="text-sm text-muted-foreground">Prof. {subject.teacher}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <p className="text-sm font-medium">{subject.attendance}%</p>
                      <p className="text-xs text-muted-foreground">Attendance</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium">{subject.attended}/{subject.totalClasses}</p>
                      <p className="text-xs text-muted-foreground">Classes</p>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={
                        subject.attendance >= 90 ? 'text-green-600 bg-green-100' :
                        subject.attendance >= 80 ? 'text-yellow-600 bg-yellow-100' :
                        'text-red-600 bg-red-100'
                      }
                    >
                      {subject.attendance >= 90 ? 'Excellent' :
                       subject.attendance >= 80 ? 'Good' : 'Needs Improvement'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}