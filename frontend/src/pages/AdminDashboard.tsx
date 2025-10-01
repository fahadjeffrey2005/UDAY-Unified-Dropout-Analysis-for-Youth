import React, { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  Shield, 
  TrendingUp,
  Calendar,
  Bell,
  Activity,
  UserPlus,
  Settings,
  BarChart3,
  Filter,
  Search,
  Download,
  Eye,
  AlertTriangle,
  DollarSign,
  UserCheck,
  Clock,
  Target
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { dashboardAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import { formatDate } from '../lib/utils'
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts'

// Mock data for comprehensive admin dashboard
const mockAdminData = {
  overview: {
    totalStudents: 1250,
    totalTeachers: 45,
    totalClasses: 120,
    activeMentors: 25
  },
  analytics: {
    highRiskStudents: 15,
    feeOverdue: 8,
    attendanceBelow80: 23,
    performanceDeclining: 12
  },
  riskDistribution: [
    { name: 'High Risk', value: 15, color: '#ef4444' },
    { name: 'Medium Risk', value: 35, color: '#f59e0b' },
    { name: 'Low Risk', value: 50, color: '#10b981' }
  ],
  attendanceTrends: [
    { month: 'Jan', attendance: 85, students: 1200 },
    { month: 'Feb', attendance: 87, students: 1210 },
    { month: 'Mar', attendance: 84, students: 1220 },
    { month: 'Apr', attendance: 89, students: 1230 },
    { month: 'May', attendance: 91, students: 1240 },
    { month: 'Jun', attendance: 88, students: 1250 }
  ],
  performanceOverTime: [
    { month: 'Jan', average: 78, highPerformers: 45, lowPerformers: 12 },
    { month: 'Feb', average: 80, highPerformers: 48, lowPerformers: 10 },
    { month: 'Mar', average: 79, highPerformers: 46, lowPerformers: 11 },
    { month: 'Apr', average: 82, highPerformers: 52, lowPerformers: 9 },
    { month: 'May', average: 84, highPerformers: 55, lowPerformers: 8 },
    { month: 'Jun', average: 83, highPerformers: 53, lowPerformers: 7 }
  ],
  students: [
    {
      id: 1,
      name: 'John Smith',
      class: 'Grade 10A',
      mentor: 'Dr. Sarah Wilson',
      riskLevel: 'high',
      attendance: 75,
      performance: 68,
      feesStatus: 'overdue',
      lastActivity: '2024-01-15'
    },
    {
      id: 2,
      name: 'Emily Johnson',
      class: 'Grade 9B',
      mentor: 'Prof. Michael Brown',
      riskLevel: 'medium',
      attendance: 82,
      performance: 75,
      feesStatus: 'paid',
      lastActivity: '2024-01-16'
    },
    {
      id: 3,
      name: 'David Lee',
      class: 'Grade 11A',
      mentor: 'Dr. Sarah Wilson',
      riskLevel: 'low',
      attendance: 95,
      performance: 88,
      feesStatus: 'paid',
      lastActivity: '2024-01-16'
    },
    {
      id: 4,
      name: 'Sarah Davis',
      class: 'Grade 10B',
      mentor: 'Dr. Lisa Garcia',
      riskLevel: 'high',
      attendance: 70,
      performance: 65,
      feesStatus: 'overdue',
      lastActivity: '2024-01-14'
    },
    {
      id: 5,
      name: 'Michael Chen',
      class: 'Grade 9A',
      mentor: 'Prof. Michael Brown',
      riskLevel: 'medium',
      attendance: 85,
      performance: 78,
      feesStatus: 'paid',
      lastActivity: '2024-01-16'
    }
  ],
  teachers: [
    {
      id: 1,
      name: 'Dr. Sarah Wilson',
      subject: 'Mathematics',
      classes: ['Grade 10A', 'Grade 11A'],
      students: 45,
      performance: 92,
      experience: '8 years'
    },
    {
      id: 2,
      name: 'Prof. Michael Brown',
      subject: 'Physics',
      classes: ['Grade 9A', 'Grade 9B'],
      students: 38,
      performance: 88,
      experience: '12 years'
    },
    {
      id: 3,
      name: 'Dr. Lisa Garcia',
      subject: 'Chemistry',
      classes: ['Grade 10B', 'Grade 11B'],
      students: 42,
      performance: 85,
      experience: '6 years'
    }
  ],
  classes: ['Grade 9A', 'Grade 9B', 'Grade 10A', 'Grade 10B', 'Grade 11A', 'Grade 11B'],
  mentors: ['Dr. Sarah Wilson', 'Prof. Michael Brown', 'Dr. Lisa Garcia', 'Dr. James Taylor', 'Ms. Anna Martinez'],
  riskLevels: ['high', 'medium', 'low']
}

export default function AdminDashboard() {
  const { user } = useAuthStore()
  const [notifications, setNotifications] = useState([])
  const [filters, setFilters] = useState({
    class: 'all',
    mentor: 'all',
    riskLevel: 'all',
    search: ''
  })
  const [filteredStudents, setFilteredStudents] = useState(mockAdminData.students)

  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => dashboardAPI.getAdminDashboard(),
    select: (response) => response.data
  })

  const { data: notificationsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => dashboardAPI.getNotifications(),
    select: (response) => response.data.notifications
  })

  useEffect(() => {
    if (notificationsData) {
      setNotifications(notificationsData)
    }
  }, [notificationsData])

  // Filter students based on current filters
  useEffect(() => {
    let filtered = mockAdminData.students

    if (filters.class !== 'all') {
      filtered = filtered.filter(student => student.class === filters.class)
    }

    if (filters.mentor !== 'all') {
      filtered = filtered.filter(student => student.mentor === filters.mentor)
    }

    if (filters.riskLevel !== 'all') {
      filtered = filtered.filter(student => student.riskLevel === filters.riskLevel)
    }

    if (filters.search) {
      filtered = filtered.filter(student => 
        student.name.toLowerCase().includes(filters.search.toLowerCase())
      )
    }

    setFilteredStudents(filtered)
  }, [filters])

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getFeesStatusColor = (status: string) => {
    switch (status) {
      case 'overdue': return 'bg-red-100 text-red-800 border-red-200'
      case 'paid': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-600 mb-2">Error loading dashboard</p>
          <p className="text-sm text-gray-600">{error.message}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.name}. Here's what's happening at your institution.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
          <Button size="sm">
            <UserPlus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockAdminData.overview.totalStudents.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Teachers</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockAdminData.overview.totalTeachers}</div>
            <p className="text-xs text-muted-foreground">
              +2 new this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Classes</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockAdminData.overview.totalClasses}</div>
            <p className="text-xs text-muted-foreground">
              Across all grades
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Mentors</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockAdminData.overview.activeMentors}</div>
            <p className="text-xs text-muted-foreground">
              Providing guidance
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Risk Students</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{mockAdminData.analytics.highRiskStudents}</div>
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
            <div className="text-2xl font-bold text-yellow-600">{mockAdminData.analytics.feeOverdue}</div>
            <p className="text-xs text-muted-foreground">
              Students with pending fees
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Attendance</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{mockAdminData.analytics.attendanceBelow80}</div>
            <p className="text-xs text-muted-foreground">
              Below 80% attendance
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Declining Performance</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{mockAdminData.analytics.performanceDeclining}</div>
            <p className="text-xs text-muted-foreground">
              Performance dropping
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Risk Distribution */}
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
                    data={mockAdminData.riskDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {mockAdminData.riskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => [`${value}%`, 'Percentage']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Attendance Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance Trends</CardTitle>
            <CardDescription>Monthly attendance patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockAdminData.attendanceTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="attendance" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    name="Attendance %"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Over Time */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Over Time</CardTitle>
          <CardDescription>Academic performance trends and high/low performers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockAdminData.performanceOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="average" 
                  stackId="1" 
                  stroke="#3b82f6" 
                  fill="#3b82f6" 
                  name="Average Score"
                />
                <Area 
                  type="monotone" 
                  dataKey="highPerformers" 
                  stackId="2" 
                  stroke="#10b981" 
                  fill="#10b981" 
                  name="High Performers"
                />
                <Area 
                  type="monotone" 
                  dataKey="lowPerformers" 
                  stackId="3" 
                  stroke="#ef4444" 
                  fill="#ef4444" 
                  name="Low Performers"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filters & Search</span>
          </CardTitle>
          <CardDescription>Filter students by various criteria</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Search Students</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by name..."
                  className="w-full pl-10 pr-4 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                  value={filters.search}
                  onChange={(e) => setFilters({...filters, search: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Class</label>
              <select
                className="w-full p-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                value={filters.class}
                onChange={(e) => setFilters({...filters, class: e.target.value})}
              >
                <option value="all">All Classes</option>
                {mockAdminData.classes.map((cls) => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Mentor</label>
              <select
                className="w-full p-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                value={filters.mentor}
                onChange={(e) => setFilters({...filters, mentor: e.target.value})}
              >
                <option value="all">All Mentors</option>
                {mockAdminData.mentors.map((mentor) => (
                  <option key={mentor} value={mentor}>{mentor}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Risk Level</label>
              <select
                className="w-full p-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                value={filters.riskLevel}
                onChange={(e) => setFilters({...filters, riskLevel: e.target.value})}
              >
                <option value="all">All Risk Levels</option>
                {mockAdminData.riskLevels.map((level) => (
                  <option key={level} value={level}>{level.charAt(0).toUpperCase() + level.slice(1)} Risk</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Students Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Students Overview</CardTitle>
          <CardDescription>
            Showing {filteredStudents.length} of {mockAdminData.students.length} students
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredStudents.map((student) => (
              <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium">{student.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {student.class} • {student.mentor}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <p className="text-sm font-medium">{student.attendance}%</p>
                    <p className="text-xs text-muted-foreground">Attendance</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium">{student.performance}%</p>
                    <p className="text-xs text-muted-foreground">Performance</p>
                  </div>
                  <Badge className={getRiskColor(student.riskLevel)}>
                    {student.riskLevel} risk
                  </Badge>
                  <Badge className={getFeesStatusColor(student.feesStatus)}>
                    {student.feesStatus}
                  </Badge>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Teachers Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Teachers Overview</CardTitle>
          <CardDescription>Faculty performance and class assignments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockAdminData.teachers.map((teacher) => (
              <div key={teacher.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <GraduationCap className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium">{teacher.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {teacher.subject} • {teacher.experience}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Classes: {teacher.classes.join(', ')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <p className="text-sm font-medium">{teacher.students}</p>
                    <p className="text-xs text-muted-foreground">Students</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium">{teacher.performance}%</p>
                    <p className="text-xs text-muted-foreground">Performance</p>
                  </div>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}