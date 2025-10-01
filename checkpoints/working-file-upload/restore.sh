#!/bin/bash

# 🎯 RESTORE WORKING FILE UPLOAD CHECKPOINT
# This script restores the working file upload functionality

echo "🔄 Restoring Working File Upload Checkpoint..."

# Navigate to project root
cd "$(dirname "$0")/../.."

# Copy files back to their locations
echo "📁 Copying files..."

cp checkpoints/working-file-upload/TeacherDashboard.tsx frontend/src/pages/
cp checkpoints/working-file-upload/FileList.tsx frontend/src/components/
cp checkpoints/working-file-upload/FileUploadModal.tsx frontend/src/components/
cp checkpoints/working-file-upload/files.js backend/routes/
cp checkpoints/working-file-upload/api.ts frontend/src/lib/

echo "✅ Checkpoint restored successfully!"
echo "🎉 File upload functionality is now working again!"
echo ""
echo "📋 What's restored:"
echo "   - Clickable 'Files Uploaded' card"
echo "   - FileUploadModal with progress bar"
echo "   - Drag & drop functionality"
echo "   - File validation and error handling"
echo "   - Complete UI integration"
echo ""
echo "🚀 Run 'npm start' in frontend to test!"
