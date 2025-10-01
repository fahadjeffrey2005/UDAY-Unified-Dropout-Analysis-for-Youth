import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog'
import { Button } from './ui/button'
import { 
  Users, 
  Search
} from 'lucide-react'
import { Input } from './ui/input'
import StudentDetailModal from './StudentDetailModal'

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

interface StudentListModalProps {
  isOpen: boolean
  onClose: () => void
  className: string
  subject: string
  students: Student[]
}

const StudentListModal: React.FC<StudentListModalProps> = ({
  isOpen,
  onClose,
  className,
  subject,
  students
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [riskFilter, setRiskFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all')
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [isStudentDetailOpen, setIsStudentDetailOpen] = useState(false)

  const getRiskColor = (riskLevel: string, riskScore: number) => {
    if (riskLevel === 'low') return '#10b981' // Green
    if (riskLevel === 'medium') return '#f59e0b' // Yellow
    if (riskLevel === 'high') return '#ef4444' // Red
    
    // Gradient based on risk score (0-100)
    if (riskScore <= 30) return '#10b981' // Green
    if (riskScore <= 70) return '#f59e0b' // Yellow
    return '#ef4444' // Red
  }


  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRisk = riskFilter === 'all' || student.riskLevel === riskFilter
    return matchesSearch && matchesRisk
  })

  const handleStudentClick = (student: Student) => {
    setSelectedStudent(student)
    setIsStudentDetailOpen(true)
  }

  const riskStats = {
    low: students.filter(s => s.riskLevel === 'low' || s.riskScore <= 30).length,
    medium: students.filter(s => s.riskLevel === 'medium' || (s.riskScore > 30 && s.riskScore <= 70)).length,
    high: students.filter(s => s.riskLevel === 'high' || s.riskScore > 70).length
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>{className} - {subject}</span>
            </DialogTitle>
            <DialogDescription>
              Student list with risk assessment indicators
            </DialogDescription>
          </DialogHeader>

          {/* Risk Statistics */}
          <div className="flex justify-center space-x-8 mb-6 py-4 border-b">
            <div className="text-center">
              <div className="text-2xl font-semibold text-green-600 dark:text-green-400">{riskStats.low}</div>
              <div className="text-sm text-gray-500">Low Risk</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-semibold text-yellow-600 dark:text-yellow-400">{riskStats.medium}</div>
              <div className="text-sm text-gray-500">Medium Risk</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-semibold text-red-600 dark:text-red-400">{riskStats.high}</div>
              <div className="text-sm text-gray-500">High Risk</div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex space-x-3 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-0 bg-gray-50 dark:bg-gray-800/50"
              />
            </div>
            <div className="flex space-x-1">
              {['all', 'low', 'medium', 'high'].map((filter) => (
                <Button
                  key={filter}
                  variant={riskFilter === filter ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setRiskFilter(filter as any)}
                  className="text-xs px-3"
                >
                  {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Student List */}
          <div className="overflow-y-auto max-h-96 space-y-2">
            {filteredStudents.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No students found matching your criteria.
              </div>
            ) : (
              filteredStudents.map((student) => (
                <div
                  key={student.id}
                  className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors p-4 border-b border-gray-100 dark:border-gray-800 last:border-0"
                  onClick={() => handleStudentClick(student)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{
                          backgroundColor: getRiskColor(student.riskLevel, student.riskScore)
                        }}
                      />
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-gray-100">{student.name}</h3>
                        <p className="text-sm text-gray-500">{student.rollNumber}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-300">
                      <div className="text-center">
                        <div className="font-medium">{student.attendance}%</div>
                        <div className="text-xs text-gray-500">Attendance</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">{student.averageScore}%</div>
                        <div className="text-xs text-gray-500">Score</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex justify-end pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <StudentDetailModal
          isOpen={isStudentDetailOpen}
          onClose={() => {
            setIsStudentDetailOpen(false)
            setSelectedStudent(null)
          }}
          student={selectedStudent}
          className={className}
          subject={subject}
        />
      )}
    </>
  )
}

export default StudentListModal
