import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  AppBar,
  Toolbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { createSummary, uploadFile } from '../../services/api';

const CreateSummary = () => {
  const navigate = useNavigate();
  const [summaryType, setSummaryType] = useState('text');
  const [inputMethod, setInputMethod] = useState('type');
  const [content, setContent] = useState('');
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const userId = localStorage.getItem('userId');

      if (inputMethod === 'upload' && file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('user_id', userId);
        formData.append('summary_type', summaryType);
        formData.append('title', title);

        await uploadFile(formData);
      } else {
        await createSummary({
          user_id: userId,
          content,
          summary_type: summaryType,
          title,
        });
      }

      setSuccess('Summary created successfully!');
      setTimeout(() => {
        navigate('/my-summaries');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create summary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Button color="inherit" startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard')}>
            Back
          </Button>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, ml: 2 }}>
            Create New Summary
          </Typography>
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="md">
        <Box sx={{ mt: 4 }}>
          <Paper elevation={3} sx={{ padding: 4 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            {success && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {success}
              </Alert>
            )}
            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="title"
                label="Summary Title"
                name="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <FormControl fullWidth margin="normal">
                <InputLabel>Summary Type</InputLabel>
                <Select
                  value={summaryType}
                  label="Summary Type"
                  onChange={(e) => setSummaryType(e.target.value)}
                >
                  <MenuItem value="text">General Text</MenuItem>
                  <MenuItem value="code">Code</MenuItem>
                  <MenuItem value="research">Research Paper</MenuItem>
                  <MenuItem value="documentation">Documentation</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth margin="normal">
                <InputLabel>Input Method</InputLabel>
                <Select
                  value={inputMethod}
                  label="Input Method"
                  onChange={(e) => setInputMethod(e.target.value)}
                >
                  <MenuItem value="type">Type/Paste Content</MenuItem>
                  <MenuItem value="upload">Upload File</MenuItem>
                </Select>
              </FormControl>
              {inputMethod === 'type' ? (
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  multiline
                  rows={10}
                  id="content"
                  label="Content to Summarize"
                  name="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              ) : (
                <Box sx={{ mt: 2 }}>
                  <Button variant="outlined" component="label" fullWidth>
                    Choose File (PDF, TXT, MD)
                    <input type="file" hidden accept=".pdf,.txt,.md" onChange={handleFileChange} />
                  </Button>
                  {file && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      Selected: {file.name}
                    </Typography>
                  )}
                </Box>
              )}
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3 }}
                disabled={loading || (inputMethod === 'upload' && !file) || (inputMethod === 'type' && !content)}
              >
                {loading ? <CircularProgress size={24} /> : 'Create Summary'}
              </Button>
            </Box>
          </Paper>
        </Box>
      </Container>
    </>
  );
};

export default CreateSummary;
