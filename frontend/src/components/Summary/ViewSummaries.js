import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  AppBar,
  Toolbar,
  Button,
  Typography,
  Card,
  CardContent,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  Box,
  Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import ShareIcon from '@mui/icons-material/Share';
import RefreshIcon from '@mui/icons-material/Refresh';
import { getUserSummaries, deleteSummary, shareSummary, regenerateSummary } from '../../services/api';

const ViewSummaries = () => {
  const navigate = useNavigate();
  const [summaries, setSummaries] = useState([]);
  const [selectedSummary, setSelectedSummary] = useState(null);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [regenerateDialogOpen, setRegenerateDialogOpen] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSummaries();
  }, []);

  const fetchSummaries = async () => {
    try {
      const userId = localStorage.getItem('userId');
      const response = await getUserSummaries(userId);
      setSummaries(response.data);
    } catch (err) {
      setError('Failed to fetch summaries');
    }
  };

  const handleDelete = async (summaryId) => {
    if (window.confirm('Are you sure you want to delete this summary?')) {
      try {
        await deleteSummary(summaryId);
        setSuccess('Summary deleted successfully');
        fetchSummaries();
      } catch (err) {
        setError('Failed to delete summary');
      }
    }
  };

  const handleShare = async () => {
    try {
      await shareSummary(selectedSummary._id, recipientEmail);
      setSuccess('Summary shared successfully');
      setShareDialogOpen(false);
      setRecipientEmail('');
    } catch (err) {
      setError('Failed to share summary');
    }
  };

  const handleRegenerate = async () => {
    try {
      await regenerateSummary(selectedSummary._id, feedback);
      setSuccess('Summary regenerated successfully');
      setRegenerateDialogOpen(false);
      setFeedback('');
      fetchSummaries();
    } catch (err) {
      setError('Failed to regenerate summary');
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
            My Summaries
          </Typography>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
        <Grid container spacing={3}>
          {summaries.map((summary) => (
            <Grid item xs={12} md={6} key={summary._id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <Typography variant="h6" gutterBottom>
                      {summary.title}
                    </Typography>
                    <Chip label={summary.summary_type} size="small" color="primary" />
                  </Box>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {summary.summary_text?.substring(0, 200)}...
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Created: {new Date(summary.created_at).toLocaleDateString()}
                  </Typography>
                  <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => {
                        setSelectedSummary(summary);
                        setShareDialogOpen(true);
                      }}
                    >
                      <ShareIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="info"
                      onClick={() => {
                        setSelectedSummary(summary);
                        setRegenerateDialogOpen(true);
                      }}
                    >
                      <RefreshIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDelete(summary._id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Share Dialog */}
        <Dialog open={shareDialogOpen} onClose={() => setShareDialogOpen(false)}>
          <DialogTitle>Share Summary</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Recipient Email"
              type="email"
              fullWidth
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShareDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleShare} variant="contained">
              Share
            </Button>
          </DialogActions>
        </Dialog>

        {/* Regenerate Dialog */}
        <Dialog open={regenerateDialogOpen} onClose={() => setRegenerateDialogOpen(false)}>
          <DialogTitle>Regenerate Summary</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Feedback (optional)"
              multiline
              rows={4}
              fullWidth
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Provide feedback to improve the summary..."
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRegenerateDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleRegenerate} variant="contained">
              Regenerate
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
};

export default ViewSummaries;
