import { useState, useEffect, useCallback, useRef } from 'react';
import { TextField, InputAdornment, IconButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Rechercher...',
  debounceMs = 300,
}) {
  const [localValue, setLocalValue] = useState(value || '');
  const debounceRef = useRef(null);

  // Sync external value changes
  useEffect(() => {
    if (value !== localValue) {
      const syncTimer = window.setTimeout(() => setLocalValue(value || ''), 0);
      return () => window.clearTimeout(syncTimer);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const debouncedOnChange = useCallback(
    (newValue) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      debounceRef.current = setTimeout(() => {
        onChange(newValue);
      }, debounceMs);
    },
    [onChange, debounceMs]
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    debouncedOnChange(newValue);
  };

  const handleClear = () => {
    setLocalValue('');
    onChange('');
  };

  return (
    <TextField
      size="small"
      placeholder={placeholder}
      value={localValue}
      onChange={handleChange}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
          </InputAdornment>
        ),
        endAdornment: localValue ? (
          <InputAdornment position="end">
            <IconButton
              size="small"
              onClick={handleClear}
              sx={{ p: 0.5, color: 'text.secondary' }}
            >
              <ClearIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </InputAdornment>
        ) : null,
        sx: {
          borderRadius: 2,
          backgroundColor: '#f7fafc',
          '& fieldset': { borderColor: '#e2e8f0' },
          '&:hover fieldset': { borderColor: '#cbd5e0 !important' },
          '&.Mui-focused fieldset': { borderColor: 'primary.main !important' },
          '&.Mui-focused': { backgroundColor: '#ffffff' },
        },
      }}
      sx={{
        '& .MuiInputBase-input': {
          fontSize: '0.875rem',
        },
      }}
    />
  );
}
