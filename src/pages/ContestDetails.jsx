import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Chip,
  Grid,
  Card,
  CardContent,
  Stack,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Divider,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { apiClient } from "./api";
import { EmojiEvents, Article, Star } from "@mui/icons-material";

const ContestDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [contest, setContest] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState(0);
  const [submissionsError, setSubmissionsError] = useState(false);

  useEffect(() => {
    apiClient
      .get("/cookie")
      .then((res) => setUser(res.data))
      .catch(() => setUser(null));
    apiClient.get(`/contest/${id}`).then((res) => setContest(res.data));
    apiClient
      .get(`/contest/${id}/leaderboard`)
      .then((res) => setLeaderboard(res.data));
    apiClient
      .get(`/contest/${id}/submissions`)
      .then((res) => setSubmissions(res.data))
      .catch(() => setSubmissionsError(true));
  }, [id]);

  const isActive = () => {
    if (!contest) return false;
    const now = new Date();
    return (
      now >= new Date(contest.start_date) && now <= new Date(contest.end_date)
    );
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const getStatusChip = (status) => (
    <Chip
      label={status}
      color={
        status === "Accepted"
          ? "success"
          : status === "Rejected"
            ? "error"
            : "warning"
      }
      size="small"
      variant="outlined"
    />
  );

  const rankIcon = (i) =>
    i === 0 ? (
      <EmojiEvents sx={{ color: "#FFD700" }} />
    ) : i === 1 ? (
      <EmojiEvents sx={{ color: "#C0C0C0" }} />
    ) : i === 2 ? (
      <EmojiEvents sx={{ color: "#CD7F32" }} />
    ) : (
      <Star sx={{ color: "#bbb" }} />
    );

  if (!contest)
    return (
      <Typography mt={5} align="center">
        Loading...
      </Typography>
    );

  return (
    <Box maxWidth="1100px" mx="auto" px={2} py={4}>
      {/* Hero Header */}
      <Box mb={4}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Button variant="outlined" onClick={() => navigate(-1)}>
            ← Back
          </Button>
          <Button
            variant="contained"
            color="secondary"
            onClick={() => navigate("/")}
          >
            🏠 Home
          </Button>
        </Box>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Typography variant="h4" fontWeight="bold">
            {contest.name}
          </Typography>
          <Button
            variant="outlined"
            onClick={() => navigate(`/contest/${id}/edit`)}
          >
            ✏️ Edit
          </Button>

        </Box>
        <Stack
          direction="row"
          spacing={2}
          mt={1}
          flexWrap="wrap"
          sx={{ "& .MuiChip-root": { mb: 1 } }}
        >
          {isActive() && <Chip label="Active" color="primary" />}
          <Chip label={`Project: ${contest.project_name}`} />
          <Chip label={`By: ${contest.created_by}`} />
          <Chip label={`Ends: ${formatDate(contest.end_date)}`} />
        </Stack>

        {user && isActive() && (
          <Box mt={2}>
            <Button
              variant="contained"
              onClick={() => navigate(`/contest/${id}/submit`)}
            >
              ➕ Submit Article
            </Button>
          </Box>
        )}
      </Box>

      {/* Tabs */}
      <Tabs value={tab} onChange={(e, val) => setTab(val)} sx={{ mb: 3 }}>
        <Tab label="Overview" />
        <Tab label="Leaderboard" />
        <Tab label="Submissions" />
      </Tabs>

      {/* Tab: Overview */}
      {tab === 0 && (
        <Stack spacing={4}>
          {/* Contest Overview */}
          <Card elevation={3} sx={{ borderRadius: 4, p: 4 }}>
            <Stack spacing={2}>
              <Typography variant="h5" fontWeight="bold">
                📘 Contest Overview
              </Typography>
              <Divider />
              <Grid container spacing={2} justifyContent={"space-between"}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    🧪 Project Name
                  </Typography>
                  <Typography>{contest.project_name}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    👤 Hosted By
                  </Typography>
                  <Typography>{contest.created_by}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    📅 Start Date
                  </Typography>
                  <Typography>{formatDate(contest.start_date)}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    🛑 End Date
                  </Typography>
                  <Typography>{formatDate(contest.end_date)}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    📝 Description
                  </Typography>
                  <Typography>{contest.description}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    🔗 Code Repository
                  </Typography>
                  <a
                    href={contest.code_link}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "#1976d2" }}
                  >
                    {contest.code_link}
                  </a>
                </Grid>
              </Grid>
            </Stack>
          </Card>

          {/* Rules & Scoring */}
          {/* <Card elevation={3} sx={{ borderRadius: 4, p: 4 }}>
            <Stack spacing={2}>
              <Typography variant="h5" fontWeight="bold">
                ⚙️ Rules & Scoring
              </Typography>
              <Divider />
              <Grid container spacing={3} justifyContent={"space-between"}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    📚 Article Namespace
                  </Typography>
                  <Chip
                    label={contest.rules.article_namespace}
                    variant="outlined"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    🔐 User Role
                  </Typography>
                  <Chip label={contest.rules.user_role} variant="outlined" />
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    📌 Custom Rules
                  </Typography>
                  <Typography>
                    {contest.rules.custom_rules || "None provided."}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    🎯 Jury Members
                  </Typography>
                  <Typography>{contest.jury_members.join(", ")}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Box
                    sx={{
                      border: "1px dashed #1976d2",
                      p: 2,
                      borderRadius: 2,
                      textAlign: "center",
                    }}
                  >
                    <Typography variant="subtitle2" color="text.secondary">
                      🏅 Scoring System
                    </Typography>
                    <Typography variant="body1" mt={1}>
                      ✅ <strong>+{contest.marks_setting_accepted}</strong> for
                      Accepted &nbsp;&nbsp;&nbsp; ❌{" "}
                      <strong>{contest.marks_setting_rejected}</strong> for
                      Rejected
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Stack>
          </Card> */}
          {/* Rules Card */}
          <Card elevation={3} sx={{ borderRadius: 4, p: 4 }}>
            <Stack spacing={2}>
              <Typography variant="h5" fontWeight="bold">
                ⚙️ Rules
              </Typography>
              <Divider />
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    📚 Article Namespace
                  </Typography>
                  <Chip label={contest.rules.article_namespace} variant="outlined" />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    🔐 User Role
                  </Typography>
                  <Chip label={contest.rules.user_role} variant="outlined" />
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    📌 Custom Rules
                  </Typography>
                  <Typography>
                    {contest.rules.custom_rules || "None provided."}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    🎯 Jury Members
                  </Typography>
                  <Typography>{contest.jury_members.join(", ")}</Typography>
                </Grid>
              </Grid>
            </Stack>
          </Card>

          {/* Scoring Card */}
          <Card
            elevation={3}
            sx={{
              borderRadius: 4,
              p: 4,
              mt: 3,
              background: "text.secondary"
            }}
          >
            <Stack spacing={2} alignItems="center" color="text.secondary">
              <Typography variant="h5" fontWeight="bold" color="text.secondary">
                🏅 Scoring System
              </Typography>
              <Divider sx={{ width: "100%", color: "text.secondary" }} />
              <Typography variant="body1" mt={1} color="text.secondary">
                ✅ <strong>+{contest.marks_setting_accepted}</strong> for Accepted
              </Typography>
              <Typography variant="body1" color="text.secondary">
                ❌ <strong>{contest.marks_setting_rejected}</strong> for Rejected
              </Typography>
            </Stack>
          </Card>

        </Stack>
      )}

      {/* Tab: Leaderboard */}
      {tab === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              🏆 Leaderboard
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Rank</TableCell>
                    <TableCell>User</TableCell>
                    <TableCell>Score</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {leaderboard.map((entry, index) => (
                    <TableRow key={entry.user_id}>
                      <TableCell>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          {rankIcon(index)} {index + 1}
                        </Stack>
                      </TableCell>
                      <TableCell>{entry.username}</TableCell>
                      <TableCell>{entry.total_score}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Tab: Submissions */}
      {tab === 2 && (
        <>
          {submissionsError ? (
            <Typography color="error">
              🔒 You don't have access to view submissions.
            </Typography>
          ) : submissions.length === 0 ? (
            <Typography>No submissions found.</Typography>
          ) : (
            <Grid container spacing={2}>
              {submissions.map((sub) => (
                <Grid item xs={12} sm={6} md={4} key={sub.id}>
                  <Card
                    sx={{
                      p: 2,
                      cursor: "pointer",
                      "&:hover": { boxShadow: 6 },
                    }}
                    onClick={() => navigate(`/submission/${sub.id}`)}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Article color="primary" />
                      <Typography fontWeight="bold">
                        {sub.article_title}
                      </Typography>
                    </Stack>
                    <Box mt={1}>{getStatusChip(sub.status)}</Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </>
      )}
    </Box>
  );
};

export default ContestDetails;
