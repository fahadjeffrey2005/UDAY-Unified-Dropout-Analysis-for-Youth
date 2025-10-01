import React, { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from './ui/dropdown-menu'
import { 
  Database, 
  Upload, 
  Trash2, 
  CheckCircle, 
  AlertCircle,
  Loader2
} from 'lucide-react'
import { riskAnalysisAPI } from '../lib/api'
import ModelTrainingModal from './ModelTrainingModal'

interface TrainDataButtonProps {
  userRole?: string
}

interface TrainingStatus {
  exists: boolean
  valid: boolean
  features?: string[]
  target?: string
  modelType?: string
  error?: string
}

export default function TrainDataButton({ userRole }: TrainDataButtonProps) {
  const [isTrainingModalOpen, setIsTrainingModalOpen] = useState(false)
  const [trainingStatus, setTrainingStatus] = useState<TrainingStatus | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)


  // Check training status on component mount
  useEffect(() => {
    checkTrainingStatus()
  }, [])

  const checkTrainingStatus = async () => {
    try {
      setIsLoading(true)
      const response = await riskAnalysisAPI.getTrainingStatus()
      setTrainingStatus(response.data.modelInfo)
    } catch (error) {
      console.error('Error checking training status:', error)
      setTrainingStatus({ exists: false, valid: false })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteModel = async () => {
    if (!window.confirm('Are you sure you want to clear the training data? This will allow you to train with new data. This action cannot be undone.')) {
      return
    }

    try {
      setIsDeleting(true)
      await riskAnalysisAPI.deleteModel()
      setTrainingStatus({ exists: false, valid: false })
      console.log('Model deleted successfully')
    } catch (error) {
      console.error('Error deleting model:', error)
      alert('Failed to delete model. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleTrainingComplete = (success: boolean, message: string) => {
    if (success) {
      // Refresh training status after successful training
      checkTrainingStatus()
    }
    console.log('Training completed:', message)
  }

  const getButtonVariant = () => {
    if (trainingStatus?.exists && trainingStatus?.valid) {
      return 'default' // Green when trained
    }
    return 'outline'
  }

  const getButtonStyle = () => {
    if (trainingStatus?.exists && trainingStatus?.valid) {
      return {
        backgroundColor: '#10b981', // Green background when trained
        borderColor: '#10b981',
        color: 'white'
      }
    }
    // Red by default when no training or invalid
    return {
      backgroundColor: '#ef4444', // Red background by default
      borderColor: '#ef4444',
      color: 'white'
    }
  }

  const getButtonIcon = () => {
    if (isLoading) {
      return <Loader2 className="h-4 w-4 animate-spin" />
    }
    if (trainingStatus?.exists && trainingStatus?.valid) {
      return <CheckCircle className="h-4 w-4" />
    }
    if (trainingStatus?.exists && !trainingStatus?.valid) {
      return <AlertCircle className="h-4 w-4" />
    }
    return <Database className="h-4 w-4" />
  }

  const getButtonText = () => {
    if (isLoading) {
      return 'Checking...'
    }
    if (trainingStatus?.exists && trainingStatus?.valid) {
      return 'Data Trained'
    }
    if (trainingStatus?.exists && !trainingStatus?.valid) {
      return 'Invalid Model'
    }
    return 'Train Data'
  }

  // Only show for admin users (temporarily showing for all users)
  // if (userRole !== 'admin') {
  //   return null
  // }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant={getButtonVariant()}
            style={getButtonStyle()}
            disabled={isLoading || isDeleting}
            className="min-w-[120px]"
          >
            {getButtonIcon()}
            <span className="ml-2">{getButtonText()}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem 
            onClick={() => setIsTrainingModalOpen(true)}
            className="cursor-pointer"
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload Training Data
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={checkTrainingStatus}
            className="cursor-pointer"
          >
            <Database className="h-4 w-4 mr-2" />
            Refresh Status
          </DropdownMenuItem>
          
          {(trainingStatus?.exists) && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={handleDeleteModel}
                disabled={isDeleting}
                className="cursor-pointer text-red-600 focus:text-red-600 hover:bg-red-50"
              >
                {isDeleting ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4 mr-2" />
                )}
                Clear Training Data
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Training Modal */}
      <ModelTrainingModal
        isOpen={isTrainingModalOpen}
        onClose={() => setIsTrainingModalOpen(false)}
        onTrainingComplete={handleTrainingComplete}
      />
    </>
  )
}
