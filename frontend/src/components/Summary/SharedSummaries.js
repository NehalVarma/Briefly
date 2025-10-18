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
  Chip,
  Box,
  Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { getSharedSummaries } from '../../services/api';

const SharedSummaries = () => {
  const navigate = useNavigate();
  const [summaries, setSummaries] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSharedSummaries();
  }, []);

  const fetchSharedSummaries = async () => {
    try {
      const userId = localStorage.getItem('userId');
      const response = await getSharedSummaries(userId);
      setSummaries(response.data);
    } catch (err) {
      setError('Failed to fetch shared summaries');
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
            Shared with Me
          </Typography>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {summaries.length === 0 ? (
          <Typography variant="h6" align="center" color="text.secondary">
            No summaries shared with you yet
          </Typography>
        ) : (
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
                      Shared by: {summary.owner_email}
                    </Typography>
                    <br />
                    <Typography variant="caption" color="text.secondary">
                      Created: {new Date(summary.created_at).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </>
  );
};

export default SharedSummaries;
