import React, { useState, useEffect } from 'react'
import { Check, XCircle, Users, Calendar, Save } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

interface Student {
  id: string
  name: string
  rollNumber: string
  class?: string
  attendance?: number
  averageScore?: number
  riskLevel?: string
  riskScore?: number
}

interface AttendanceRecord {
  studentId: string
  status: 'present' | 'absent'
  notes?: string
}

interface AttendanceModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (attendance: AttendanceRecord[]) => void
  students: Student[]
  subject?: string
  date?: string
  className?: string
  availableClasses?: string[]
  availableSubjects?: string[]
  onClassChange?: (className: string) => void
  onSubjectChange?: (subject: string) => void
}

export default function AttendanceModal({
  isOpen,
  onClose,
  onSave,
  students,
  subject = 'General',
  date = new Date().toISOString().split('T')[0],
  className = '',
  availableClasses = [],
  availableSubjects = [],
  onClassChange,
  onSubjectChange
}: AttendanceModalProps) {
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, 'present' | 'absent'>>({})
  const [isLoading, setIsLoading] = useState(false)

  // Initialize attendance records
  useEffect(() => {
    if (isOpen && students.length > 0) {
      const initialRecords: Record<string, 'present' | 'absent'> = {}
      students.forEach(student => {
        initialRecords[student.id] = 'present' // Default to present
      })
      setAttendanceRecords(initialRecords)
    }
  }, [isOpen, students, className, subject]) // Reset when class or subject changes

  const handleAttendanceChange = (studentId: string, status: 'present' | 'absent') => {
    setAttendanceRecords(prev => ({
      ...prev,
      [studentId]: status
    }))
  }

  const handleMarkAll = (status: 'present' | 'absent') => {
    const newRecords: Record<string, 'present' | 'absent'> = {}
    students.forEach(student => {
      newRecords[student.id] = status
    })
    setAttendanceRecords(newRecords)
  }


  const handleSave = async () => {
    if (students.length === 0) {
      console.error('No students to mark attendance for')
      return
    }
    
    setIsLoading(true)
    try {
      const records: AttendanceRecord[] = Object.entries(attendanceRecords).map(([studentId, status]) => ({
        studentId,
        status
      }))
      
      await onSave(records)
      onClose()
    } catch (error) {
      console.error('Error saving attendance:', error)
      // Error handling is done in the parent component
    } finally {
      setIsLoading(false)
    }
  }

  const presentCount = Object.values(attendanceRecords).filter(status => status === 'present').length
  const absentCount = Object.values(attendanceRecords).filter(status => status === 'absent').length

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Mark Attendance</span>
          </DialogTitle>
          <DialogDescription>
            {new Date(date).toLocaleDateString()} • {students.length} students
          </DialogDescription>
          
          {/* Class and Subject Selectors */}
          <div className="flex items-center space-x-4 mt-4">
            {availableClasses.length > 0 && onClassChange && (
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium">Class:</label>
                <Select value={className} onValueChange={onClassChange}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableClasses.map((cls) => (
                      <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            {availableSubjects.length > 0 && onSubjectChange && (
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium">Subject:</label>
                <Select value={subject} onValueChange={onSubjectChange}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSubjects.map((subj) => (
                      <SelectItem key={subj} value={subj}>{subj}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Summary */}
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <Check className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Present: {presentCount}</span>
              </div>
              <div className="flex items-center space-x-2">
                <XCircle className="h-4 w-4 text-red-600" />
                <span className="text-sm font-medium">Absent: {absentCount}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">Total: {students.length}</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="text-sm text-muted-foreground">
                {students.length > 0 ? Math.round((presentCount / students.length) * 100) : 0}% Present
              </div>
              <div className="flex items-center space-x-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleMarkAll('present')}
                  className="h-7 px-2 text-xs"
                >
                  All Present
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleMarkAll('absent')}
                  className="h-7 px-2 text-xs"
                >
                  All Absent
                </Button>
              </div>
            </div>
          </div>

          {/* Student List */}
          <div className="max-h-96 overflow-y-auto space-y-2">
            {students.map((student) => (
              <div
                key={student.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-primary">
                      {student.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">{student.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Roll: {student.rollNumber} {student.class && `• ${student.class}`}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {student.attendance && (
                    <Badge variant="outline" className="text-xs">
                      {student.attendance}% Overall
                    </Badge>
                  )}
                  
                  <div className="flex items-center space-x-1">
                    <Button
                      variant={attendanceRecords[student.id] === 'present' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleAttendanceChange(student.id, 'present')}
                      className="h-8 px-3"
                    >
                      <Check className="h-3 w-3 mr-1" />
                      Present
                    </Button>
                    <Button
                      variant={attendanceRecords[student.id] === 'absent' ? 'destructive' : 'outline'}
                      size="sm"
                      onClick={() => handleAttendanceChange(student.id, 'absent')}
                      className="h-8 px-3"
                    >
                      <XCircle className="h-3 w-3 mr-1" />
                      Absent
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-sm text-muted-foreground">
              {presentCount} present, {absentCount} absent out of {students.length} students
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={onClose} disabled={isLoading}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isLoading}>
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Attendance
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
