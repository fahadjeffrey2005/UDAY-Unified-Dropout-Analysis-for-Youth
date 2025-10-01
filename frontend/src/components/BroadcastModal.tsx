import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { 
  Megaphone, 
  Send, 
  Trash2, 
  Plus,
  Calendar,
  User
} from 'lucide-react'

interface Broadcast {
  id: string
  title: string
  message: string
  date: string
  author: string
  recipients: string[]
}

interface BroadcastModalProps {
  isOpen: boolean
  onClose: () => void
  onSendBroadcast: (broadcast: { title: string; message: string; recipients: string[] }) => Promise<void>
  onDeleteBroadcast: (broadcastId: string) => Promise<void>
  broadcasts: Broadcast[]
  isLoading?: boolean
}

const BroadcastModal: React.FC<BroadcastModalProps> = ({
  isOpen,
  onClose,
  onSendBroadcast,
  onDeleteBroadcast,
  broadcasts,
  isLoading = false
}) => {
  const [isComposing, setIsComposing] = useState(false)
  const [newBroadcast, setNewBroadcast] = useState({
    title: '',
    message: '',
    recipients: ''
  })
  const [isSending, setIsSending] = useState(false)

  const handleSendBroadcast = async () => {
    if (!newBroadcast.title.trim() || !newBroadcast.message.trim()) {
      alert('Please fill in both title and message')
      return
    }

    setIsSending(true)
    try {
      const recipients = newBroadcast.recipients
        .split(',')
        .map(r => r.trim())
        .filter(r => r.length > 0)

      await onSendBroadcast({
        title: newBroadcast.title,
        message: newBroadcast.message,
        recipients: recipients.length > 0 ? recipients : ['All Students']
      })

      setNewBroadcast({ title: '', message: '', recipients: '' })
      setIsComposing(false)
    } catch (error) {
      console.error('Error sending broadcast:', error)
    } finally {
      setIsSending(false)
    }
  }

  const handleDeleteBroadcast = async (broadcastId: string) => {
    if (window.confirm('Are you sure you want to delete this broadcast?')) {
      try {
        await onDeleteBroadcast(broadcastId)
      } catch (error) {
        console.error('Error deleting broadcast:', error)
      }
    }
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Megaphone className="h-5 w-5" />
            <span>Broadcast Management</span>
          </DialogTitle>
          <DialogDescription>
            Send announcements and view past broadcasts
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-between items-center mb-6">
          <div className="text-sm text-gray-500">
            {broadcasts.length} total broadcasts
          </div>
          <Button
            onClick={() => setIsComposing(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>New Broadcast</span>
          </Button>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-200px)] space-y-4">
          {/* New Broadcast Form */}
          {isComposing && (
            <div className="border border-blue-200 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-blue-900 dark:text-blue-100">Compose New Broadcast</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsComposing(false)
                    setNewBroadcast({ title: '', message: '', recipients: '' })
                  }}
                >
                  Cancel
                </Button>
              </div>
              
              <div className="space-y-3">
                <Input
                  placeholder="Broadcast title..."
                  value={newBroadcast.title}
                  onChange={(e) => setNewBroadcast(prev => ({ ...prev, title: e.target.value }))}
                  className="border-blue-200"
                />
                
                <Textarea
                  placeholder="Type your message here..."
                  value={newBroadcast.message}
                  onChange={(e) => setNewBroadcast(prev => ({ ...prev, message: e.target.value }))}
                  className="min-h-24 border-blue-200"
                />
                
                <Input
                  placeholder="Recipients (comma-separated, leave empty for all students)"
                  value={newBroadcast.recipients}
                  onChange={(e) => setNewBroadcast(prev => ({ ...prev, recipients: e.target.value }))}
                  className="border-blue-200"
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsComposing(false)
                    setNewBroadcast({ title: '', message: '', recipients: '' })
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSendBroadcast}
                  disabled={isSending || !newBroadcast.title.trim() || !newBroadcast.message.trim()}
                  className="flex items-center space-x-2"
                >
                  <Send className="h-4 w-4" />
                  <span>{isSending ? 'Sending...' : 'Send Broadcast'}</span>
                </Button>
              </div>
            </div>
          )}

          {/* Past Broadcasts */}
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900 dark:text-gray-100">Past Broadcasts</h3>
            {broadcasts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No broadcasts sent yet.
              </div>
            ) : (
              broadcasts.map((broadcast) => (
                <div
                  key={broadcast.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-medium text-gray-900 dark:text-gray-100">
                          {broadcast.title}
                        </h4>
                        <div className="flex items-center space-x-1 text-xs text-gray-500">
                          <Calendar className="h-3 w-3" />
                          <span>{formatDate(broadcast.date)}</span>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                        {broadcast.message}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <User className="h-3 w-3" />
                          <span>by {broadcast.author}</span>
                        </div>
                        <div>
                          To: {broadcast.recipients.join(', ')}
                        </div>
                      </div>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteBroadcast(broadcast.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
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

export default BroadcastModal
