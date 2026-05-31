import { useState, useRef } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';

export default function ImageUpload({
  value,
  onChange,
  label = 'Image',
  previewUrl,
}) {
  const inputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const displayPreview = previewUrl || (value instanceof File ? URL.createObjectURL(value) : null);

  const handleFileSelect = (file) => {
    if (file && file.type.startsWith('image/')) {
      onChange(file);
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <Box sx={{ width: '100%' }}>
      {label && (
        <Typography
          variant="caption"
          sx={{
            fontWeight: 600,
            color: 'text.secondary',
            mb: 1,
            display: 'block',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            fontSize: '0.7rem',
          }}
        >
          {label}
        </Typography>
      )}

      <Box
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        sx={{
          position: 'relative',
          border: '2px dashed',
          borderColor: isDragOver ? 'primary.main' : '#d4dce8',
          borderRadius: 3,
          backgroundColor: isDragOver ? 'rgba(30,58,95,0.04)' : '#fafbfc',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          overflow: 'hidden',
          '&:hover': {
            borderColor: 'primary.light',
            backgroundColor: 'rgba(30,58,95,0.02)',
          },
        }}
      >
        {displayPreview ? (
          <Box sx={{ position: 'relative', width: '100%' }}>
            <Box
              component="img"
              src={displayPreview}
              alt="Aperçu"
              sx={{
                width: '100%',
                height: 180,
                objectFit: 'cover',
                display: 'block',
              }}
            />
            <IconButton
              size="small"
              onClick={handleClear}
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                backgroundColor: 'rgba(255,255,255,0.9)',
                backdropFilter: 'blur(4px)',
                '&:hover': { backgroundColor: '#ffffff' },
                boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
              }}
            >
              <CloseIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        ) : (
          <Box
            className="flex flex-col items-center justify-center"
            sx={{ py: 4, px: 3 }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: 3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isDragOver ? 'rgba(30,58,95,0.08)' : '#edf2f7',
                mb: 2,
                transition: 'background-color 0.2s ease',
              }}
            >
              <CloudUploadIcon
                sx={{
                  fontSize: 26,
                  color: isDragOver ? 'primary.main' : '#a0aec0',
                  transition: 'color 0.2s ease',
                }}
              />
            </Box>
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                fontWeight: 500,
                mb: 0.5,
              }}
            >
              Cliquez ou glissez une image
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: '#a0aec0' }}
            >
              PNG, JPG, WEBP — Max 5 Mo
            </Typography>
          </Box>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          style={{ display: 'none' }}
        />
      </Box>
    </Box>
  );
}
