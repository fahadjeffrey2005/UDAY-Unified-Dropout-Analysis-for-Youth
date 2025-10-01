import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { 
  Download, 
  Trash2, 
  FileText, 
  Image, 
  File, 
  Calendar,
  User,
  Filter,
  Search,
  Plus
} from 'lucide-react'
import { Input } from './ui/input'
import FileUploadModal from './FileUploadModal'

interface FileItem {
  _id: string
  originalName: string
  fileName: string
  fileSize: number
  mimeType: string
  uploadDate: string
  description: string
  subject: string
  class: string
  downloadCount: number
  teacher: {
    _id: string
    name: string
    email: string
  }
}

interface FileListProps {
  files: FileItem[]
  onDownload: (fileId: string, fileName: string) => void
  onDelete: (fileId: string) => void
  onUpload?: (formData: FormData) => Promise<void>
  isLoading?: boolean
  showTeacherInfo?: boolean
}

const FileList: React.FC<FileListProps> = ({ 
  files, 
  onDownload, 
  onDelete, 
  onUpload,
  isLoading = false,
  showTeacherInfo = false 
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterSubject, setFilterSubject] = useState('')
  const [filterClass, setFilterClass] = useState('')
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) {
      return <Image className="h-5 w-5 text-blue-500" />
    } else if (mimeType === 'application/pdf') {
      return <FileText className="h-5 w-5 text-red-500" />
    } else {
      return <File className="h-5 w-5 text-gray-500" />
    }
  }

  const getFileTypeBadge = (mimeType: string) => {
    if (mimeType.startsWith('image/')) {
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Image</Badge>
    } else if (mimeType === 'application/pdf') {
      return <Badge variant="secondary" className="bg-red-100 text-red-800">PDF</Badge>
    } else if (mimeType.includes('word')) {
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Word</Badge>
    } else if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) {
      return <Badge variant="secondary" className="bg-green-100 text-green-800">Excel</Badge>
    } else if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) {
      return <Badge variant="secondary" className="bg-orange-100 text-orange-800">PowerPoint</Badge>
    } else {
      return <Badge variant="secondary" className="bg-gray-100 text-gray-800">Document</Badge>
    }
  }

  // Filter files based on search and filter criteria
  const filteredFiles = files.filter(file => {
    const matchesSearch = file.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSubject = !filterSubject || file.subject === filterSubject
    const matchesClass = !filterClass || file.class === filterClass
    
    return matchesSearch && matchesSubject && matchesClass
  })

  // Get unique subjects and classes for filter dropdowns
  const uniqueSubjects = Array.from(new Set(files.map(file => file.subject).filter(Boolean)))
  const uniqueClasses = Array.from(new Set(files.map(file => file.class).filter(Boolean)))

  const handleUpload = async (formData: FormData) => {
    if (onUpload) {
      setIsUploading(true)
      try {
        await onUpload(formData)
      } finally {
        setIsUploading(false)
      }
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Files</CardTitle>
          <CardDescription>Loading files...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-20 bg-gray-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader 
        className={`${onUpload ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors' : ''}`}
        onClick={onUpload ? () => setIsUploadModalOpen(true) : undefined}
      >
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Files ({filteredFiles.length})</span>
          </div>
          {onUpload && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={(e) => {
                e.stopPropagation()
                setIsUploadModalOpen(true)
              }}
            >
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </CardTitle>
        <CardDescription>
          {onUpload ? 'Click to upload files or manage existing files' : 'Manage and download uploaded files'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Search and Filters */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm"
              >
                <option value="">All Subjects</option>
                {uniqueSubjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
            
            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm"
            >
              <option value="">All Classes</option>
              {uniqueClasses.map(className => (
                <option key={className} value={className}>{className}</option>
              ))}
            </select>
          </div>
        </div>

        {/* File List */}
        {filteredFiles.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No files found</p>
            {searchTerm || filterSubject || filterClass ? (
              <p className="text-sm">Try adjusting your search or filters</p>
            ) : (
              <p className="text-sm">Upload your first file to get started</p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFiles.map((file) => (
              <div
                key={file._id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-4 flex-1">
                  {getFileIcon(file.mimeType)}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-medium text-gray-900 truncate">
                        {file.originalName}
                      </h4>
                      {getFileTypeBadge(file.mimeType)}
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>{formatFileSize(file.fileSize)}</span>
                      <span className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(file.uploadDate)}</span>
                      </span>
                      <span>{file.downloadCount} downloads</span>
                    </div>
                    
                    {file.description && (
                      <p className="text-sm text-gray-600 mt-1 truncate">
                        {file.description}
                      </p>
                    )}
                    
                    <div className="flex items-center space-x-2 mt-1">
                      {file.subject && (
                        <Badge variant="outline" className="text-xs">
                          {file.subject}
                        </Badge>
                      )}
                      {file.class && (
                        <Badge variant="outline" className="text-xs">
                          {file.class}
                        </Badge>
                      )}
                    </div>
                    
                    {showTeacherInfo && (
                      <div className="flex items-center space-x-1 mt-1 text-xs text-gray-500">
                        <User className="h-3 w-3" />
                        <span>by {file.teacher.name}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDownload(file._id, file.originalName)}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDelete(file._id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {/* File Upload Modal */}
      {onUpload && (
        <FileUploadModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          onUpload={handleUpload}
          isUploading={isUploading}
        />
      )}
    </Card>
  )
}

export default FileList
