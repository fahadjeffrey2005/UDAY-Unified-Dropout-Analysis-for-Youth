import React, { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  BookOpen, 
  Users,
  Calendar,
  TrendingUp,
  FileText,
  Megaphone,
  CheckSquare,
  Plus,
  Trash2,
  Brain,
  PieChart
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { dashboardAPI, attendanceAPI, fileAPI, riskAnalysisAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { useToast } from '../hooks/use-toast'
import AttendanceModal from '../components/AttendanceModal'
import FileList from '../components/FileList'
import AddScheduleModal from '../components/AddScheduleModal'
import RiskAnalysisModal from '../components/RiskAnalysisModal'
import ClassRiskAnalysisModal from '../components/ClassRiskAnalysisModal'
import TrainDataButton from '../components/TrainDataButton'
import FileUploadModal from '../components/FileUploadModal'
import StudentListModal from '../components/StudentListModal'
import BroadcastModal from '../components/BroadcastModal'


interface ScheduleItem {
  id: string
  title: string
  time: string
  room: string
  type: 'class' | 'office' | 'meeting' | 'other'
  status: 'active' | 'upcoming' | 'available' | 'completed'
}

export default function TeacherDashboard() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [notifications, setNotifications] = useState([])

  // Calculate risk distribution from mock data
  const calculateRiskDistribution = () => {
    const allStudents = Object.values(mockTeacherData.students).flat()
    const riskCounts = {
      low: 0,
      medium: 0,
      high: 0,
      notAssessed: 0
    }
    
    allStudents.forEach(student => {
      switch (student.riskLevel) {
        case 'low':
          riskCounts.low++
          break
        case 'medium':
          riskCounts.medium++
          break
        case 'high':
          riskCounts.high++
          break
        default:
          riskCounts.notAssessed++
      }
    })
    
    return [
      { name: 'Low Risk', value: riskCounts.low, color: '#10b981' },
      { name: 'Medium Risk', value: riskCounts.medium, color: '#f59e0b' },
      { name: 'High Risk', value: riskCounts.high, color: '#ef4444' },
      { name: 'Not Assessed', value: riskCounts.notAssessed, color: '#6b7280' }
    ]
  }
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false)
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [isAddScheduleModalOpen, setIsAddScheduleModalOpen] = useState(false)
  const [isRiskAnalysisModalOpen, setIsRiskAnalysisModalOpen] = useState(false)
  const [isClassRiskModalOpen, setIsClassRiskModalOpen] = useState(false)
  const [selectedClassForRisk, setSelectedClassForRisk] = useState('')
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([])
  const [isFileUploadModalOpen, setIsFileUploadModalOpen] = useState(false)
  const [isStudentListModalOpen, setIsStudentListModalOpen] = useState(false)
  const [selectedClassForStudents, setSelectedClassForStudents] = useState('')
  const [selectedSubjectForStudents, setSelectedSubjectForStudents] = useState('')
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['teacher-dashboard'],
    queryFn: () => dashboardAPI.getTeacherDashboard(),
    select: (response) => response.data
  })

  const { data: notificationsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => dashboardAPI.getNotifications(),
    select: (response) => response.data.notifications
  })

  // Mock data for teacher dashboard
  const mockTeacherData = {
    classes: ['Grade 9A', 'Grade 9B', 'Grade 10A', 'Grade 10B'],
    subjects: ['Mathematics', 'Physics', 'Chemistry', 'English', 'Computer Science', 'Biology'],
    students: {
      'Grade 9A': [
        { id: '1', name: 'Arjun Sharma', rollNumber: '9A001', email: 'arjun.sharma@school.edu', attendance: 95, averageScore: 88, riskLevel: 'low', riskScore: 25, lastUpdated: '2024-12-01' },
        { id: '2', name: 'Priya Patel', rollNumber: '9A002', email: 'priya.patel@school.edu', attendance: 78, averageScore: 72, riskLevel: 'medium', riskScore: 65, lastUpdated: '2024-12-01' },
        { id: '3', name: 'Rahul Kumar', rollNumber: '9A003', email: 'rahul.kumar@school.edu', attendance: 65, averageScore: 68, riskLevel: 'high', riskScore: 85, lastUpdated: '2024-12-01' },
        { id: '4', name: 'Sneha Gupta', rollNumber: '9A004', email: 'sneha.gupta@school.edu', attendance: 92, averageScore: 85, riskLevel: 'low', riskScore: 20, lastUpdated: '2024-12-01' },
        { id: '5', name: 'Vikram Singh', rollNumber: '9A005', email: 'vikram.singh@school.edu', attendance: 88, averageScore: 79, riskLevel: 'medium', riskScore: 55, lastUpdated: '2024-12-01' }
      ],
      'Grade 9B': [
        { id: '6', name: 'Ananya Reddy', rollNumber: '9B001', email: 'ananya.reddy@school.edu', attendance: 90, averageScore: 82, riskLevel: 'low', riskScore: 30, lastUpdated: '2024-12-01' },
        { id: '7', name: 'Karthik Verma', rollNumber: '9B002', email: 'grace.lee@school.edu', attendance: 85, averageScore: 75, riskLevel: 'medium', riskScore: 60, lastUpdated: '2024-12-01' },
        { id: '8', name: 'Meera Agarwal', rollNumber: '9B003', email: 'henry.taylor@school.edu', attendance: 70, averageScore: 65, riskLevel: 'high', riskScore: 80, lastUpdated: '2024-12-01' },
        { id: '9', name: 'Rohan Joshi', rollNumber: '9B004', email: 'ivy.chen@school.edu', attendance: 95, averageScore: 90, riskLevel: 'low', riskScore: 15, lastUpdated: '2024-12-01' },
        { id: '10', name: 'Kavya Iyer', rollNumber: '9B005', email: 'jack.anderson@school.edu', attendance: 82, averageScore: 78, riskLevel: 'medium', riskScore: 50, lastUpdated: '2024-12-01' }
      ],
      'Grade 10A': [
        { id: '11', name: 'Aditya Nair', rollNumber: '10A001', email: 'aditya.nair@school.edu', attendance: 88, averageScore: 85, riskLevel: 'low', riskScore: 35, lastUpdated: '2024-12-01' },
        { id: '12', name: 'Divya Menon', rollNumber: '10A002', email: 'divya.menon@school.edu', attendance: 75, averageScore: 70, riskLevel: 'medium', riskScore: 65, lastUpdated: '2024-12-01' },
        { id: '13', name: 'Suresh Pillai', rollNumber: '10A003', email: 'suresh.pillai@school.edu', attendance: 92, averageScore: 88, riskLevel: 'low', riskScore: 25, lastUpdated: '2024-12-01' },
        { id: '14', name: 'Lakshmi Krishnan', rollNumber: '10A004', email: 'lakshmi.krishnan@school.edu', attendance: 68, averageScore: 62, riskLevel: 'high', riskScore: 90, lastUpdated: '2024-12-01' },
        { id: '15', name: 'Rajesh Raman', rollNumber: '10A005', email: 'rajesh.raman@school.edu', attendance: 90, averageScore: 83, riskLevel: 'low', riskScore: 30, lastUpdated: '2024-12-01' }
      ],
      'Grade 10B': [
        { id: '16', name: 'Deepika Srinivasan', rollNumber: '10B001', email: 'peter.harris@school.edu', attendance: 85, averageScore: 80, riskLevel: 'medium', riskScore: 55, lastUpdated: '2024-12-01' },
        { id: '17', name: 'Manoj Venkatesh', rollNumber: '10B002', email: 'quinn.clark@school.edu', attendance: 78, averageScore: 72, riskLevel: 'medium', riskScore: 60, lastUpdated: '2024-12-01' },
        { id: '18', name: 'Shruti Bhat', rollNumber: '10B003', email: 'rachel.lewis@school.edu', attendance: 95, averageScore: 92, riskLevel: 'low', riskScore: 20, lastUpdated: '2024-12-01' },
        { id: '19', name: 'Nikhil Rao', rollNumber: '10B004', email: 'sam.walker@school.edu', attendance: 72, averageScore: 68, riskLevel: 'high', riskScore: 85, lastUpdated: '2024-12-01' },
        { id: '20', name: 'Pooja Desai', rollNumber: '10B005', email: 'tina.hall@school.edu', attendance: 88, averageScore: 82, riskLevel: 'low', riskScore: 35, lastUpdated: '2024-12-01' }
      ]
    }
  }

  // File queries
  const { data: teacherFiles, isLoading: filesLoading } = useQuery({
    queryKey: ['teacher-files', (user as any)?._id],
    queryFn: () => fileAPI.getTeacherFiles((user as any)?._id || ''),
    select: (response) => response.data.files,
    enabled: !!(user as any)?._id
  })

  // Attendance mutation
  const markAttendanceMutation = useMutation({
    mutationFn: attendanceAPI.markAttendance,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['student-dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    }
  })


  // File upload mutation
  const uploadFileMutation = useMutation({
    mutationFn: fileAPI.uploadFile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-files'] })
    }
  })

  // File delete mutation
  const deleteFileMutation = useMutation({
    mutationFn: fileAPI.deleteFile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-files'] })
    }
  })

  const handleMarkAttendance = (className: string, subject: string) => {
    const students = (mockTeacherData.students as any)[className] || []
    
    if (students.length === 0) {
      toast({
        title: "No Students Found",
        description: `No students found for class ${className}. Please check the class data.`,
        variant: "destructive"
      })
      return
    }
    
    setSelectedClass(className)
    setSelectedSubject(subject)
    setIsAttendanceModalOpen(true)
  }

  const handleQuickMarkAttendance = () => {
    // Find the first class with students
    const firstClassWithStudents = mockTeacherData.classes.find(className => {
      const students = (mockTeacherData.students as any)[className] || []
      return students.length > 0
    })
    
    if (!firstClassWithStudents) {
      toast({
        title: "No Classes Available",
        description: "No classes with students found. Please check your class data.",
        variant: "destructive"
      })
      return
    }
    
    // Use the first subject for quick attendance
    const firstSubject = mockTeacherData.subjects[0] || 'General'
    
    setSelectedClass(firstClassWithStudents)
    setSelectedSubject(firstSubject)
    setIsAttendanceModalOpen(true)
    
    toast({
      title: "Quick Attendance",
      description: `Marking attendance for ${firstClassWithStudents} - ${firstSubject}. You can change the class/subject in the modal.`,
      variant: "default"
    })
  }

  const handleSaveAttendance = async (attendanceRecords: any[]) => {
    try {
      const result = await markAttendanceMutation.mutateAsync({
        students: attendanceRecords,
        subject: selectedSubject || 'General',
        class: selectedClass || 'Unknown',
        date: new Date().toISOString().split('T')[0]
      })
      
      setIsAttendanceModalOpen(false)
      
      // Show success message
      toast({
        title: "Attendance Saved Successfully",
        description: `Marked attendance for ${result.data?.summary?.total || attendanceRecords.length} students in ${selectedClass}`,
        variant: "success"
      })
    } catch (error) {
      console.error('Error saving attendance:', error)
      
      // Show error message
      toast({
        title: "Failed to Save Attendance",
        description: "There was an error saving the attendance. Please try again.",
        variant: "destructive"
      })
    }
  }


  const handleFileUpload = async (formData: FormData) => {
    try {
      await uploadFileMutation.mutateAsync(formData)
    } catch (error) {
      console.error('Error uploading file:', error)
      throw error
    }
  }

  const handleFileDownload = async (fileId: string, fileName: string) => {
    try {
      const response = await fileAPI.downloadFile(fileId)
      const blob = new Blob([response.data])
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading file:', error)
    }
  }

  const handleFileDelete = async (fileId: string) => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      try {
        await deleteFileMutation.mutateAsync(fileId)
      } catch (error) {
        console.error('Error deleting file:', error)
      }
    }
  }

  const handleAddSchedule = (newScheduleItem: Omit<ScheduleItem, 'id'>) => {
    const newItem: ScheduleItem = {
      ...newScheduleItem,
      id: Date.now().toString()
    }
    setScheduleItems(prev => [...prev, newItem])
  }

  const handleDeleteSchedule = (itemId: string) => {
    if (window.confirm('Are you sure you want to delete this schedule item?')) {
      setScheduleItems(prev => prev.filter(item => item.id !== itemId))
    }
  }

  const handleRiskAnalysis = async (studentData: any) => {
    try {
      const response = await riskAnalysisAPI.analyzeStudent({ studentData })
      return response.data.analysis
    } catch (error) {
      console.error('Error analyzing student risk:', error)
      throw error
    }
  }

  const handleClassRiskAnalysis = (className: string) => {
    setSelectedClassForRisk(className)
    setIsClassRiskModalOpen(true)
  }

  const handleClassClick = (className: string, subject: string) => {
    setSelectedClassForStudents(className)
    setSelectedSubjectForStudents(subject)
    setIsStudentListModalOpen(true)
  }

  // Mock broadcast data
  const mockBroadcasts = [
    {
      id: '1',
      title: 'Important: Mid-term Exam Schedule',
      message: 'Please note that mid-term exams will begin next week. Check your individual schedules and prepare accordingly.',
      date: '2024-12-01T10:30:00Z',
      author: 'Dr. Smith',
      recipients: ['All Students']
    },
    {
      id: '2',
      title: 'Library Hours Extended',
      message: 'The library will be open until 10 PM during exam period. Study rooms are available for group sessions.',
      date: '2024-11-30T14:15:00Z',
      author: 'Dr. Smith',
      recipients: ['Grade 9A', 'Grade 9B']
    },
    {
      id: '3',
      title: 'Assignment Submission Reminder',
      message: 'Don\'t forget to submit your mathematics assignment by Friday. Late submissions will incur penalties.',
      date: '2024-11-29T09:00:00Z',
      author: 'Dr. Smith',
      recipients: ['All Students']
    }
  ]

  const handleSendBroadcast = async (broadcast: { title: string; message: string; recipients: string[] }) => {
    // Simulate API call
    console.log('Sending broadcast:', broadcast)
    // In real implementation, this would call the API
  }

  const handleDeleteBroadcast = async (broadcastId: string) => {
    // Simulate API call
    console.log('Deleting broadcast:', broadcastId)
    // In real implementation, this would call the API
  }


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'upcoming':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'available':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'completed':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'class':
        return 'text-blue-600 dark:text-blue-400'
      case 'office':
        return 'text-green-600 dark:text-green-400'
      case 'meeting':
        return 'text-purple-600 dark:text-purple-400'
      case 'other':
        return 'text-orange-600 dark:text-orange-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Teacher Dashboard
          </h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.name}! Manage your classes and students.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => setIsRiskAnalysisModalOpen(true)}>
            <Brain className="h-4 w-4 mr-2" />
            Risk Analysis
          </Button>
          <TrainDataButton userRole={user?.role} />
          <Button onClick={() => handleQuickMarkAttendance()}>
            <CheckSquare className="h-4 w-4 mr-2" />
            Mark Attendance
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Object.values(mockTeacherData.students).reduce((total, students) => total + students.length, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all classes
            </p>
          </CardContent>
        </Card>
        
        <Card 
          className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
          onClick={() => setIsFileUploadModalOpen(true)}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Files Uploaded</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teacherFiles?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Click to upload files
            </p>
          </CardContent>
        </Card>
        
        <Card 
          className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
          onClick={() => setIsBroadcastModalOpen(true)}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Broadcasts</CardTitle>
            <Megaphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              Click to manage broadcasts
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Student Risk Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <PieChart className="h-5 w-5" />
              <span>Student Risk Distribution</span>
            </CardTitle>
            <CardDescription>Overview of student risk levels across all classes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={calculateRiskDistribution()}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {calculateRiskDistribution().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any, name: string) => [`${value} students`, name]}
                    labelStyle={{ color: '#374151' }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    formatter={(value: string) => (
                      <span className="text-sm text-gray-600 dark:text-gray-300">{value}</span>
                    )}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              {calculateRiskDistribution().map((item, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span>{item.name}: {item.value} students</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Today's Schedule */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle>Today's Schedule</CardTitle>
              <CardDescription>Your classes for today</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAddScheduleModalOpen(true)}
              className="h-8 w-8 p-0"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {scheduleItems.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No schedule items for today</p>
                  <p className="text-sm">Click the + button to add one</p>
                </div>
              ) : (
                scheduleItems.map((item) => (
                  <div key={item.id} className="flex items-center space-x-3 p-3 rounded-lg border">
                    <Calendar className={`h-5 w-5 ${getTypeIcon(item.type)}`} />
                    <div className="flex-1">
                      <h4 className="text-sm font-medium">{item.title}</h4>
                      <p className="text-xs text-muted-foreground">{item.time}</p>
                      <p className="text-xs text-muted-foreground">{item.room}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant="outline" 
                        className={getStatusColor(item.status)}
                      >
                        {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteSchedule(item.id)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>


      {/* Class Management Section */}
      <Card>
        <CardHeader>
          <CardTitle>Class Management</CardTitle>
          <CardDescription>Manage attendance, view class details, and analyze student risk</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockTeacherData.classes.map((className) => (
              <div key={className} className="group border-b border-gray-100 dark:border-gray-800 last:border-0">
                <div 
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  onClick={() => handleClassClick(className, 'Mathematics')}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                      <BookOpen className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">{className}</h4>
                      <p className="text-sm text-gray-500">
                        {(mockTeacherData.students as any)[className]?.length || 0} students
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {mockTeacherData.subjects.slice(0, 2).map((subject) => (
                      <Button
                        key={subject}
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleMarkAttendance(className, subject)
                        }}
                        className="text-xs px-2 py-1 h-7"
                      >
                        {subject}
                      </Button>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleClassRiskAnalysis(className)
                      }}
                      className="text-xs px-2 py-1 h-7 text-blue-600 hover:text-blue-700"
                    >
                      Risk
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* File Management Section */}
      <FileList
        files={teacherFiles || []}
        onDownload={handleFileDownload}
        onDelete={handleFileDelete}
        onUpload={handleFileUpload}
        isLoading={filesLoading}
        showTeacherInfo={false}
      />

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest teaching activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Marked attendance for Grade 9A</p>
                <p className="text-xs text-muted-foreground">Mathematics - 1 hour ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Uploaded new file</p>
                <p className="text-xs text-muted-foreground">Lecture Notes - 3 hours ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Responded to student query</p>
                <p className="text-xs text-muted-foreground">Web Development - 5 hours ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Modal */}
      <AttendanceModal
        isOpen={isAttendanceModalOpen}
        onClose={() => setIsAttendanceModalOpen(false)}
        onSave={handleSaveAttendance}
        students={selectedClass ? (mockTeacherData.students as any)[selectedClass] || [] : []}
        subject={selectedSubject}
        date={new Date().toISOString().split('T')[0]}
        className={selectedClass}
        availableClasses={mockTeacherData.classes}
        availableSubjects={mockTeacherData.subjects}
        onClassChange={(className) => {
          setSelectedClass(className)
        }}
        onSubjectChange={(subject) => {
          setSelectedSubject(subject)
        }}
      />


      {/* Add Schedule Modal */}
      <AddScheduleModal
        isOpen={isAddScheduleModalOpen}
        onClose={() => setIsAddScheduleModalOpen(false)}
        onAdd={handleAddSchedule}
      />

      {/* Risk Analysis Modal */}
      <RiskAnalysisModal
        isOpen={isRiskAnalysisModalOpen}
        onClose={() => setIsRiskAnalysisModalOpen(false)}
        onAnalyze={handleRiskAnalysis}
      />

      {/* Class Risk Analysis Modal */}
      <ClassRiskAnalysisModal
        isOpen={isClassRiskModalOpen}
        onClose={() => setIsClassRiskModalOpen(false)}
        className={selectedClassForRisk}
        subject="Mathematics"
      />

      {/* File Upload Modal */}
      <FileUploadModal
        isOpen={isFileUploadModalOpen}
        onClose={() => setIsFileUploadModalOpen(false)}
        onUpload={handleFileUpload}
        isUploading={uploadFileMutation.isPending}
      />

      {/* Student List Modal */}
      <StudentListModal
        isOpen={isStudentListModalOpen}
        onClose={() => setIsStudentListModalOpen(false)}
        className={selectedClassForStudents}
        subject={selectedSubjectForStudents}
        students={selectedClassForStudents ? (mockTeacherData.students as any)[selectedClassForStudents] || [] : []}
      />

      {/* Broadcast Modal */}
      <BroadcastModal
        isOpen={isBroadcastModalOpen}
        onClose={() => setIsBroadcastModalOpen(false)}
        onSendBroadcast={handleSendBroadcast}
        onDeleteBroadcast={handleDeleteBroadcast}
        broadcasts={mockBroadcasts}
      />

    </div>
  )
}
