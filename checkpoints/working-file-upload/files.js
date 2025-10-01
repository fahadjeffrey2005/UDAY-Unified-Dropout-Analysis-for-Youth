const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken, authorize } = require('../middleware/auth');
const FileUpload = require('../models/FileUpload');

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// File filter to restrict file types
const fileFilter = (req, file, cb) => {
  // Allow common document and image types
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only documents and images are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Upload file
router.post('/upload', authenticateToken, authorize('teacher'), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { description, subject, class: className } = req.body;
    const teacherId = req.user._id;

    const fileUpload = new FileUpload({
      teacher: teacherId,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      description: description || '',
      subject: subject || '',
      class: className || ''
    });

    await fileUpload.save();

    res.status(201).json({
      message: 'File uploaded successfully',
      file: {
        id: fileUpload._id,
        originalName: fileUpload.originalName,
        fileName: fileUpload.fileName,
        fileSize: fileUpload.fileSize,
        mimeType: fileUpload.mimeType,
        uploadDate: fileUpload.uploadDate,
        description: fileUpload.description,
        subject: fileUpload.subject,
        class: fileUpload.class
      }
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    
    // Clean up uploaded file if database save fails
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ message: 'Failed to upload file', error: error.message });
  }
});

// Get files uploaded by teacher
router.get('/teacher/:teacherId', authenticateToken, authorize(['teacher', 'admin']), async (req, res) => {
  try {
    const { teacherId } = req.params;
    const { subject, class: className, page = 1, limit = 10 } = req.query;

    // Build filter
    let filter = { teacher: teacherId };
    if (subject) filter.subject = subject;
    if (className) filter.class = className;

    const skip = (page - 1) * limit;
    
    const files = await FileUpload.find(filter)
      .sort({ uploadDate: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('teacher', 'name email');

    const total = await FileUpload.countDocuments(filter);

    res.json({
      files,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Error fetching teacher files:', error);
    res.status(500).json({ message: 'Failed to fetch files', error: error.message });
  }
});

// Get all files (admin only)
router.get('/all', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const { subject, class: className, page = 1, limit = 10 } = req.query;

    let filter = {};
    if (subject) filter.subject = subject;
    if (className) filter.class = className;

    const skip = (page - 1) * limit;
    
    const files = await FileUpload.find(filter)
      .sort({ uploadDate: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('teacher', 'name email');

    const total = await FileUpload.countDocuments(filter);

    res.json({
      files,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Error fetching all files:', error);
    res.status(500).json({ message: 'Failed to fetch files', error: error.message });
  }
});

// Download file
router.get('/download/:fileId', authenticateToken, async (req, res) => {
  try {
    const { fileId } = req.params;
    
    const fileUpload = await FileUpload.findById(fileId);
    if (!fileUpload) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Check if user has permission to download
    const userRole = req.user.role;
    const userId = req.user._id;
    
    if (userRole !== 'admin' && fileUpload.teacher.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const filePath = fileUpload.filePath;
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found on disk' });
    }

    // Increment download count
    await FileUpload.findByIdAndUpdate(fileId, { $inc: { downloadCount: 1 } });

    // Set appropriate headers
    res.setHeader('Content-Disposition', `attachment; filename="${fileUpload.originalName}"`);
    res.setHeader('Content-Type', fileUpload.mimeType);

    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

  } catch (error) {
    console.error('Error downloading file:', error);
    res.status(500).json({ message: 'Failed to download file', error: error.message });
  }
});

// Delete file
router.delete('/:fileId', authenticateToken, authorize(['teacher', 'admin']), async (req, res) => {
  try {
    const { fileId } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;

    const fileUpload = await FileUpload.findById(fileId);
    if (!fileUpload) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Check if user has permission to delete
    if (userRole !== 'admin' && fileUpload.teacher.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Delete file from disk
    if (fs.existsSync(fileUpload.filePath)) {
      fs.unlinkSync(fileUpload.filePath);
    }

    // Delete from database
    await FileUpload.findByIdAndDelete(fileId);

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Error deleting file:', error);
    res.status(500).json({ message: 'Failed to delete file', error: error.message });
  }
});

// Get file statistics
router.get('/stats/:teacherId', authenticateToken, authorize(['teacher', 'admin']), async (req, res) => {
  try {
    const { teacherId } = req.params;

    const stats = await FileUpload.aggregate([
      { $match: { teacher: mongoose.Types.ObjectId(teacherId) } },
      {
        $group: {
          _id: null,
          totalFiles: { $sum: 1 },
          totalSize: { $sum: '$fileSize' },
          totalDownloads: { $sum: '$downloadCount' },
          subjects: { $addToSet: '$subject' },
          classes: { $addToSet: '$class' }
        }
      }
    ]);

    res.json(stats[0] || {
      totalFiles: 0,
      totalSize: 0,
      totalDownloads: 0,
      subjects: [],
      classes: []
    });
  } catch (error) {
    console.error('Error fetching file stats:', error);
    res.status(500).json({ message: 'Failed to fetch file statistics', error: error.message });
  }
});

module.exports = router;
