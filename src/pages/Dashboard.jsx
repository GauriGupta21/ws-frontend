import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient } from "./api";
import {
  Box,
  Button,
  Typography,
  Paper,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
} from "@mui/material";
import { motion } from "framer-motion";

const Dashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/user/dashboard");
      setDashboardData(response.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "active":
        return "success";
      case "ended":
        return "default";
      case "upcoming":
        return "warning";
      default:
        return "info";
    }
  };

  const getContestStatus = (startDate, endDate) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (now < start) return { text: "Upcoming", color: "warning" };
    if (now > end) return { text: "Ended", color: "default" };
    return { text: "Active", color: "success" };
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="80vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!dashboardData) {
    return (
      <Typography color="error" textAlign="center" mt={4}>
        Failed to load dashboard data
      </Typography>
    );
  }

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ px: 2, py: 4, maxWidth: 1200, mx: "auto" }}
    >
      {/* Navigation Buttons */}
      <Box display="flex" gap={2} mb={3}>
        <Button variant="outlined" onClick={() => navigate(-1)}>
          ← Back
        </Button>
        <Button variant="outlined" onClick={() => navigate("/")}>
          🏠 Home
        </Button>
      </Box>

      {/* Header */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          🎯 Dashboard
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Welcome, {dashboardData.username}!
        </Typography>
        <Typography variant="subtitle1" mt={1}>
          Total Score:{" "}
          <Box component="span" fontWeight="bold" color="primary.main">
            {dashboardData.total_score}
          </Box>
        </Typography>
      </Paper>

      {/* Contest Performance Overview */}
      <Box mb={5}>
        <Typography variant="h5" mb={2}>
          📊 Contest Performance
        </Typography>
        <Grid container spacing={3}>
          {dashboardData.contest_wise_scores.map((contest) => (
            <Grid
              item
              xs={12}
              sm={6}
              md={4}
              key={contest.contest_id}
              onClick={() => navigate(`/contest/${contest.contest_id}`)}
              sx={{
                cursor: "pointer",
                p: 2,
                borderRadius: 2,
                boxShadow: 3,
                "&:hover": { boxShadow: 6, bgcolor: "grey.100" },
              }}
            >
              <Typography variant="h6" gutterBottom>
                {contest.contest_name}
              </Typography>
              <Box display="flex" justifyContent="space-between" mt={1}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Score
                  </Typography>
                  <Typography variant="h6" color="primary">
                    {contest.contest_score}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Submissions
                  </Typography>
                  <Typography variant="h6">{contest.submission_count}</Typography>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Submissions by Contest */}
      <Box mb={5}>
        <Typography variant="h5" mb={2}>
          📝 Your Submissions
        </Typography>
        {dashboardData.submissions_by_contest.map((contestGroup) => (
          <Box key={contestGroup.contest_id} mb={3}>
            <Typography
              variant="h6"
              sx={{ cursor: "pointer", color: "primary.main" }}
              onClick={() => navigate(`/contest/${contestGroup.contest_id}`)}
              mb={1}
            >
              {contestGroup.contest_name}
            </Typography>

            <Grid container spacing={2}>
              {contestGroup.submissions.map((submission) => (
                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={4}
                  key={submission.id}
                  sx={{
                    p: 2,
                    boxShadow: 3,
                    borderRadius: 2,
                    cursor: "pointer",
                    "&:hover": { boxShadow: 6, bgcolor: "grey.100" },
                  }}
                  onClick={() => navigate(`/submission/${submission.id}`)}
                >
                  <Typography variant="subtitle1" gutterBottom noWrap>
                    {submission.article_title}
                  </Typography>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    fontSize={14}
                    color="text.secondary"
                  >
                    <Box>
                      📅 {formatDate(submission.submitted_at)}
                    </Box>
                    <Chip
                      label={submission.status}
                      color={getStatusColor(submission.status)}
                      size="small"
                    />
                  </Box>
                  <Typography
                    variant="body2"
                    mt={1}
                    fontWeight="bold"
                    color="text.primary"
                  >
                    Score: {submission.score}
                  </Typography>
                </Grid>
              ))}
            </Grid>
          </Box>
        ))}
      </Box>

      {/* Created Contests */}
      <Box mb={5}>
        <Typography variant="h5" mb={2}>
          🏆 Created Contests
        </Typography>
        <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Contest Name</TableCell>
                <TableCell>Project</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Period</TableCell>
                <TableCell>Submissions</TableCell>
                <TableCell>Scoring</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {dashboardData.created_contests.map((contest) => {
                const status = getContestStatus(contest.start_date, contest.end_date);
                return (
                  <TableRow
                    key={contest.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => navigate(`/contest/${contest.id}`)}
                  >
                    <TableCell>
                      <Typography fontWeight="bold">{contest.name}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {contest.description}
                      </Typography>
                    </TableCell>
                    <TableCell>{contest.project_name}</TableCell>
                    <TableCell>
                      <Chip
                        label={status.text}
                        color={status.color}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(contest.start_date)} - {formatDate(contest.end_date)}
                      </Typography>
                    </TableCell>
                    <TableCell>{contest.submission_count}</TableCell>
                    <TableCell>
                      <Typography color="success.main" component="span" mr={1}>
                        +{contest.marks_setting_accepted}
                      </Typography>
                      <Typography color="error.main" component="span">
                        {contest.marks_setting_rejected}
                      </Typography>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Jury Contests */}
      <Box mb={5}>
        <Typography variant="h5" mb={2}>
          ⚖️ Jury Duties
        </Typography>
        <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Contest Name</TableCell>
                <TableCell>Project</TableCell>
                <TableCell>Created By</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Period</TableCell>
                <TableCell>Submissions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {dashboardData.jury_contests.map((contest) => {
                const status = getContestStatus(contest.start_date, contest.end_date);
                return (
                  <TableRow
                    key={contest.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => navigate(`/contest/${contest.id}`)}
                  >
                    <TableCell>
                      <Typography fontWeight="bold">{contest.name}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {contest.description}
                      </Typography>
                    </TableCell>
                    <TableCell>{contest.project_name}</TableCell>
                    <TableCell>{contest.created_by}</TableCell>
                    <TableCell>
                      <Chip
                        label={status.text}
                        color={status.color}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(contest.start_date)} - {formatDate(contest.end_date)}
                      </Typography>
                    </TableCell>
                    <TableCell>{contest.submission_count}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default Dashboard;
