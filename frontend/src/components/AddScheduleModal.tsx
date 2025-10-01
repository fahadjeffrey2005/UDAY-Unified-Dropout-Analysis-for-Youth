import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Calendar, Clock, MapPin, BookOpen } from 'lucide-react'

interface ScheduleItem {
  id: string
  title: string
  time: string
  room: string
  type: 'class' | 'office' | 'meeting' | 'other'
  status: 'active' | 'upcoming' | 'available' | 'completed'
}

interface AddScheduleModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (scheduleItem: Omit<ScheduleItem, 'id'>) => void
}

const AddScheduleModal: React.FC<AddScheduleModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    title: '',
    time: '',
    room: '',
    type: 'class' as const,
    status: 'upcoming' as const
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.title && formData.time && formData.room) {
      onAdd(formData)
      setFormData({
        title: '',
        time: '',
        room: '',
        type: 'class',
        status: 'upcoming'
      })
      onClose()
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Add Schedule Item</span>
          </DialogTitle>
          <DialogDescription>
            Add a new item to your daily schedule.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right flex items-center space-x-1">
                <BookOpen className="h-4 w-4" />
                <span>Title</span>
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="col-span-3"
                placeholder="e.g., Data Structures"
                required
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="time" className="text-right flex items-center space-x-1">
                <Clock className="h-4 w-4" />
                <span>Time</span>
              </Label>
              <Input
                id="time"
                value={formData.time}
                onChange={(e) => handleInputChange('time', e.target.value)}
                className="col-span-3"
                placeholder="e.g., 9:00 AM - 10:30 AM"
                required
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="room" className="text-right flex items-center space-x-1">
                <MapPin className="h-4 w-4" />
                <span>Room</span>
              </Label>
              <Input
                id="room"
                value={formData.room}
                onChange={(e) => handleInputChange('room', e.target.value)}
                className="col-span-3"
                placeholder="e.g., Room 101"
                required
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="type" className="text-right">
                Type
              </Label>
              <select
                id="type"
                value={formData.type}
                onChange={(e) => handleInputChange('type', e.target.value)}
                className="col-span-3 px-3 py-2 border border-input bg-background rounded-md text-sm"
              >
                <option value="class">Class</option>
                <option value="office">Office Hours</option>
                <option value="meeting">Meeting</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">
                Status
              </Label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value)}
                className="col-span-3 px-3 py-2 border border-input bg-background rounded-md text-sm"
              >
                <option value="upcoming">Upcoming</option>
                <option value="active">Active</option>
                <option value="available">Available</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              Add to Schedule
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AddScheduleModal
