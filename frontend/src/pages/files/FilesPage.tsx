import React, { useState } from 'react'
import {
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Checkbox,
  LinearProgress,
  Pagination,
  Skeleton,
} from '@mui/material'
import {
  CloudUpload as UploadIcon,
  MoreVert as MoreVertIcon,
  Download as DownloadIcon,
  Delete as DeleteIcon,
  InsertDriveFile as FileIcon,
  Image as ImageIcon,
  Archive as ArchiveIcon,
} from '@mui/icons-material'
import { useGetMyFilesQuery, useUploadFileMutation, useDeleteFileMutation } from '../../store/api/fileApi'
import { formatFileSize, formatRelativeTime } from '../../utils/formatters'

const FilesPage: React.FC = () => {
  const [page, setPage] = useState(1)
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isPublic, setIsPublic] = useState(true)
  const [description, setDescription] = useState('')
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedFileId, setSelectedFileId] = useState<number | null>(null)
  
  const { data: filesData, isLoading } = useGetMyFilesQuery({
    skip: (page - 1) * 20,
    limit: 20,
  })
  
  const [uploadFile, { isLoading: uploading }] = useUploadFileMutation()
  const [deleteFile] = useDeleteFileMutation()

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setUploadDialogOpen(true)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return
    
    try {
      await uploadFile({
        file: selectedFile,
        is_public: isPublic,
        description: description || undefined,
      }).unwrap()
      
      setUploadDialogOpen(false)
      setSelectedFile(null)
      setDescription('')
      setIsPublic(true)
    } catch (error) {
      console.error('Upload failed:', error)
    }
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, fileId: number) => {
    setAnchorEl(event.currentTarget)
    setSelectedFileId(fileId)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedFileId(null)
  }

  const handleDownload = (fileId: number, filename: string) => {
    // Create download link
    const link = document.createElement('a')
    link.href = `/api/v1/files/${fileId}/download`
    link.download = filename
    link.click()
    handleMenuClose()
  }

  const handleDelete = async (fileId: number) => {
    try {
      await deleteFile(fileId).unwrap()
      handleMenuClose()
    } catch (error) {
      console.error('Delete failed:', error)
    }
  }

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) {
      return <ImageIcon color="primary" />
    } else if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('7z')) {
      return <ArchiveIcon color="warning" />
    } else {
      return <FileIcon color="action" />
    }
  }

  const getFileTypeChip = (mimeType: string) => {
    if (mimeType.startsWith('image/')) {
      return <Chip label="Image" size="small" color="primary" />
    } else if (mimeType.includes('pdf')) {
      return <Chip label="PDF" size="small" color="error" />
    } else if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('7z')) {
      return <Chip label="Archive" size="small" color="warning" />
    } else if (mimeType.includes('document') || mimeType.includes('word')) {
      return <Chip label="Document" size="small" color="info" />
    } else {
      return <Chip label="File" size="small" color="default" />
    }
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h3" component="h1">
          My Files
        </Typography>
        
        <Button
          variant="contained"
          startIcon={<UploadIcon />}
          component="label"
        >
          Upload File
          <input
            type="file"
            hidden
            onChange={handleFileSelect}
            accept="image/*,.pdf,.doc,.docx,.txt,.zip,.rar,.7z"
          />
        </Button>
      </Box>

      {/* Files Grid */}
      {isLoading ? (
        <Grid container spacing={3}>
          {Array.from({ length: 12 }).map((_, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Skeleton variant="circular" width={40} height={40} />
                    <Box sx={{ flexGrow: 1 }}>
                      <Skeleton variant="text" width="80%" />
                      <Skeleton variant="text" width="60%" />
                    </Box>
                  </Box>
                  <Skeleton variant="rectangular" width="100%" height={20} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : filesData?.files.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <UploadIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No files uploaded yet
            </Typography>
            <Typography variant="body2" color="text.disabled" sx={{ mb: 2 }}>
              Upload your first file to get started
            </Typography>
            <Button
              variant="contained"
              component="label"
              startIcon={<UploadIcon />}
            >
              Upload File
              <input
                type="file"
                hidden
                onChange={handleFileSelect}
                accept="image/*,.pdf,.doc,.docx,.txt,.zip,.rar,.7z"
              />
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Grid container spacing={3}>
            {filesData?.files.map((file) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={file.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 2,
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
                      <Box sx={{ flexShrink: 0 }}>
                        {getFileIcon(file.mime_type)}
                      </Box>
                      
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography
                          variant="subtitle2"
                          sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            mb: 0.5,
                          }}
                          title={file.original_filename}
                        >
                          {file.original_filename}
                        </Typography>
                        
                        <Typography variant="caption" color="text.disabled">
                          {formatFileSize(file.file_size)}
                        </Typography>
                      </Box>
                      
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, file.id)}
                      >
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {getFileTypeChip(file.mime_type)}
                      <Chip
                        label={file.is_public ? 'Public' : 'Private'}
                        size="small"
                        color={file.is_public ? 'success' : 'default'}
                        variant="outlined"
                      />
                    </Box>
                    
                    <Typography variant="caption" color="text.disabled" sx={{ mt: 1, display: 'block' }}>
                      {formatRelativeTime(file.created_at)}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Pagination */}
          {filesData && filesData.total > 20 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={Math.ceil(filesData.total / 20)}
                page={page}
                onChange={(_, newPage) => setPage(newPage)}
                color="primary"
              />
            </Box>
          )}
        </>
      )}

      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload File</DialogTitle>
        <DialogContent>
          {selectedFile && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Selected File:
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                {getFileIcon(selectedFile.type)}
                <Box>
                  <Typography variant="body2">{selectedFile.name}</Typography>
                  <Typography variant="caption" color="text.disabled">
                    {formatFileSize(selectedFile.size)}
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
          
          <TextField
            fullWidth
            label="Description (optional)"
            multiline
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            sx={{ mb: 2 }}
          />
          
          <FormControlLabel
            control={
              <Checkbox
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />
            }
            label="Make file public (others can download)"
          />
          
          {uploading && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress />
              <Typography variant="caption" color="text.disabled" sx={{ mt: 1 }}>
                Uploading...
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)} disabled={uploading}>
            Cancel
          </Button>
          <Button onClick={handleUpload} variant="contained" disabled={!selectedFile || uploading}>
            Upload
          </Button>
        </DialogActions>
      </Dialog>

      {/* File Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem
          onClick={() => {
            if (selectedFileId) {
              const file = filesData?.files.find(f => f.id === selectedFileId)
              if (file) {
                handleDownload(selectedFileId, file.original_filename)
              }
            }
          }}
        >
          <DownloadIcon sx={{ mr: 1 }} fontSize="small" />
          Download
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (selectedFileId) {
              handleDelete(selectedFileId)
            }
          }}
          sx={{ color: 'error.main' }}
        >
          <DeleteIcon sx={{ mr: 1 }} fontSize="small" />
          Delete
        </MenuItem>
      </Menu>
    </Container>
  )
}

export default FilesPage