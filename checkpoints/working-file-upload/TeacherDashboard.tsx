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
import AttendanceModal from '../components/AttendanceModal'
import FileList from '../components/FileList'
import AddScheduleModal from '../components/AddScheduleModal'
import RiskAnalysisModal from '../components/RiskAnalysisModal'
import ClassRiskAnalysisModal from '../components/ClassRiskAnalysisModal'
import TrainDataButton from '../components/TrainDataButton'
import FileUploadModal from '../components/FileUploadModal'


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
  const [notifications, setNotifications] = useState([])
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false)
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [isAddScheduleModalOpen, setIsAddScheduleModalOpen] = useState(false)
  const [isRiskAnalysisModalOpen, setIsRiskAnalysisModalOpen] = useState(false)
  const [isClassRiskModalOpen, setIsClassRiskModalOpen] = useState(false)
  const [selectedClassForRisk, setSelectedClassForRisk] = useState('')
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([])
  const [isFileUploadModalOpen, setIsFileUploadModalOpen] = useState(false)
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
        { id: '1', name: 'John Smith', rollNumber: '9A001', class: 'Grade 9A', attendance: 85 },
        { id: '2', name: 'Emily Johnson', rollNumber: '9A002', class: 'Grade 9A', attendance: 92 },
        { id: '3', name: 'David Lee', rollNumber: '9A003', class: 'Grade 9A', attendance: 78 }
      ],
      'Grade 9B': [
        { id: '4', name: 'Sarah Davis', rollNumber: '9B001', class: 'Grade 9B', attendance: 88 },
        { id: '5', name: 'Michael Chen', rollNumber: '9B002', class: 'Grade 9B', attendance: 75 }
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
    setSelectedClass(className)
    setSelectedSubject(subject)
    setIsAttendanceModalOpen(true)
  }

  const handleSaveAttendance = async (attendanceRecords: any[]) => {
    try {
      await markAttendanceMutation.mutateAsync({
        students: attendanceRecords,
        subject: selectedSubject,
        class: selectedClass,
        date: new Date().toISOString().split('T')[0]
      })
      setIsAttendanceModalOpen(false)
    } catch (error) {
      console.error('Error saving attendance:', error)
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
          <Button onClick={() => setIsAttendanceModalOpen(true)}>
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
            <div className="text-2xl font-bold">{dashboardData?.stats?.totalStudents || 0}</div>
            <p className="text-xs text-muted-foreground">
              Across all classes
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4</div>
            <p className="text-xs text-muted-foreground">
              This semester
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
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Broadcasts</CardTitle>
            <Megaphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              Sent today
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
                    data={[
                      { name: 'Low Risk', value: 45, color: '#10b981' },
                      { name: 'Medium Risk', value: 25, color: '#f59e0b' },
                      { name: 'High Risk', value: 15, color: '#ef4444' },
                      { name: 'Not Assessed', value: 15, color: '#6b7280' }
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {[
                      { name: 'Low Risk', value: 45, color: '#10b981' },
                      { name: 'Medium Risk', value: 25, color: '#f59e0b' },
                      { name: 'High Risk', value: 15, color: '#ef4444' },
                      { name: 'Not Assessed', value: 15, color: '#6b7280' }
                    ].map((entry, index) => (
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
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>Low Risk: 45 students</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span>Medium Risk: 25 students</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span>High Risk: 15 students</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-gray-500"></div>
                <span>Not Assessed: 15 students</span>
              </div>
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
              <div key={className} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium">{className}</h4>
                    <p className="text-sm text-muted-foreground">
                      {(mockTeacherData.students as any)[className]?.length || 0} students
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {mockTeacherData.subjects.slice(0, 2).map((subject) => (
                    <Button
                      key={subject}
                      variant="outline"
                      size="sm"
                      onClick={() => handleMarkAttendance(className, subject)}
                    >
                      <CheckSquare className="h-3 w-3 mr-1" />
                      {subject}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleClassRiskAnalysis(className)}
                    className="bg-blue-50 hover:bg-blue-100 border-blue-200"
                  >
                    <Brain className="h-3 w-3 mr-1" />
                    Risk Analysis
                  </Button>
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

    </div>
  )
}
