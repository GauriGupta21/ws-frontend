import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient } from './api';
import {
  Box,
  Button,
  Typography,
  TextField,
  Paper,
  CircularProgress,
  Alert,
  Divider,
  Grid,
  InputAdornment
} from '@mui/material';
import { motion } from 'framer-motion';
import { BookText, ExternalLink, ArrowLeft, AlertTriangle } from 'lucide-react';

const SubmitPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [contest, setContest] = useState(null);
  const [formData, setFormData] = useState({
    article_title: '',
    article_link: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    apiClient.get(`/contest/${id}`)
      .then(res => setContest(res.data))
      .catch(err => {
        console.error('Error fetching contest:', err);
        setMessage({ text: 'Error loading contest details', type: 'error' });
      });
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.article_title.trim()) {
      newErrors.article_title = 'Article title is required';
    }

    if (!formData.article_link.trim()) {
      newErrors.article_link = 'Article link is required';
    } else {
      try {
        new URL(formData.article_link);
      } catch {
        newErrors.article_link = 'Please enter a valid URL';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setMessage({ text: '', type: '' });

    try {
      const submitData = {
        article_title: formData.article_title.trim(),
        article_link: formData.article_link.trim()
      };

      const response = await apiClient.post(`/contest/${id}/submit`, submitData);
      if (response.data.message) {
        setMessage({ text: `Success! ${response.data.message}`, type: 'success' });
        setFormData({ article_title: '', article_link: '' });

        setTimeout(() => navigate(`/contest/${id}`), 2000);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to submit. Please try again.';
      setMessage({ text: errorMessage, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isActive = () => {
    if (!contest) return false;
    const now = new Date();
    return now >= new Date(contest.start_date) && now <= new Date(contest.end_date);
  };

  if (!contest) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="70vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      maxWidth="600px"
      mx="auto"
      my={4}
      px={2}
    >
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Box display="flex" alignItems="center" mb={2}>
          <Button
            onClick={() => navigate(`/contest/${id}`)}
            startIcon={<ArrowLeft size={16} />}
          >
            Back
          </Button>
          <Typography variant="h5" fontWeight="bold" ml={2}>
            Submit to {contest.name}
          </Typography>
        </Box>

        {!isActive() && (
          <Alert severity="warning" icon={<AlertTriangle size={20} />}>
            This contest is currently not accepting submissions.
          </Alert>
        )}

        <Box mt={3} mb={2}>
          <Typography variant="subtitle1" fontWeight="medium">Contest Details</Typography>
          <Divider sx={{ my: 1 }} />
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Typography fontSize={14}><strong>Project:</strong> {contest.project_name}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography fontSize={14}><strong>Namespace:</strong> {contest.rules.article_namespace}</Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography fontSize={14}>
                <strong>End Date:</strong>{' '}
                {new Date(contest.end_date).toLocaleString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </Typography>
            </Grid>
          </Grid>
        </Box>

        <Box component="form" onSubmit={handleSubmit} mt={3}>
          <TextField
            fullWidth
            label="Article Title"
            name="article_title"
            value={formData.article_title}
            onChange={handleInputChange}
            error={!!errors.article_title}
            helperText={errors.article_title}
            disabled={!isActive() || isSubmitting}
            margin="normal"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <BookText size={18} />
                </InputAdornment>
              )
            }}
          />

          <TextField
            fullWidth
            label="Article Link"
            name="article_link"
            value={formData.article_link}
            onChange={handleInputChange}
            error={!!errors.article_link}
            helperText={errors.article_link || "Please enter full Wikipedia URL."}
            disabled={!isActive() || isSubmitting}
            margin="normal"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <ExternalLink size={18} />
                </InputAdornment>
              )
            }}
          />

          {message.text && (
            <Alert severity={message.type} sx={{ mt: 2 }}>
              {message.text}
            </Alert>
          )}

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{ mt: 3, py: 1.2 }}
            disabled={!isActive() || isSubmitting}
          >
            {isSubmitting ? (
              <Box display="flex" alignItems="center" gap={1}>
                <CircularProgress size={20} />
                Submitting...
              </Box>
            ) : (
              'Submit Article'
            )}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default SubmitPage;
