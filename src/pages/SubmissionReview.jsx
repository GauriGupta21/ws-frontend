import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiClient } from "./api";

import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Link,
  Grid,
  Paper,
  Chip,
  Divider,
} from "@mui/material";

const SubmissionReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchSubmission = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get(`/submission/${id}`);
        setSubmission(response.data);
      } catch (err) {
        if (err.response?.status === 403 || err.response?.status === 401) {
          setError("You don't have permission to view this submission.");
        } else if (err.response?.status === 404) {
          setError("Submission not found.");
        } else {
          setError("Failed to load submission. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchSubmission();
    }
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    if (!submission || updating) return;

    setUpdating(true);
    setMessage("");
    setError("");

    try {
      await apiClient.put(`/submission/${id}`, { status: newStatus });
      setSubmission(prev => ({ ...prev, status: newStatus }));
      setMessage(`Submission ${newStatus} successfully!`);
    } catch (err) {
      navigate("*");
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
        <CircularProgress />
        <Typography ml={2}>Loading submission...</Typography>
      </Box>
    );
  }

  if (error && !submission) {
    return (
      <Box p={4}>
        <Button variant="outlined" onClick={() => navigate(-1)}>
          ← Back
        </Button>
        <Box mt={3}>
          <Alert severity="error">{error}</Alert>
          <Button variant="contained" color="primary" onClick={() => window.location.reload()} sx={{ mt: 2 }}>
            Try Again
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box p={4}>
      <Button variant="outlined" onClick={() => navigate(-1)} sx={{ mb: 3 }}>
        ← Back
      </Button>

      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h4">Submission Review</Typography>
        <Chip label={`#${id}`} color="primary" />
      </Box>

      <Paper elevation={3} sx={{ p: 3, mt: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle2">Submitted by</Typography>
            <Typography>User #{submission.user_id}</Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle2">Contest</Typography>
            <Typography>#{submission.contest_id}</Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle2">Status</Typography>
            <Chip
              label={submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
              color={
                submission.status === "accepted"
                  ? "success"
                  : submission.status === "rejected"
                  ? "error"
                  : "warning"
              }
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle2">Score</Typography>
            <Typography>{submission.score || "Not scored"}</Typography>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2">Submitted</Typography>
            <Typography>{formatDate(submission.submitted_at)}</Typography>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2">Article</Typography>
            <Link href={submission.article_link} target="_blank" rel="noopener">
              {submission.article_title}
            </Link>
          </Grid>
        </Grid>
      </Paper>

      {submission.status === "pending" ? (
        <Box mt={4}>
          <Typography variant="h6">Review Actions</Typography>
          <Box mt={2} display="flex" gap={2}>
            <Button
              variant="contained"
              color="success"
              onClick={() => handleStatusChange("accepted")}
              disabled={updating}
            >
              {updating ? "Processing..." : "✓ Accept Submission"}
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => handleStatusChange("rejected")}
              disabled={updating}
            >
              {updating ? "Processing..." : "✗ Reject Submission"}
            </Button>
          </Box>
        </Box>
      ) : (
        <Alert severity="info" sx={{ mt: 4 }}>
          This submission has been <strong>{submission.status}</strong> and can no longer be changed.
        </Alert>
      )}

      {message && <Alert severity="success" sx={{ mt: 3 }}>{message}</Alert>}
      {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}
    </Box>
  );
};

export default SubmissionReview;
