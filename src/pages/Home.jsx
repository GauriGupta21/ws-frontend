import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  TextField,
  Select,
  MenuItem,
  Paper,
  Fab,
  InputLabel,
  FormControl,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Add as AddIcon,
  Login,
  Brightness4,
  Brightness7,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { apiClient } from "./api";
import { ThemeContext } from "../ThemeContext";
import { Avatar, Menu, Divider } from "@mui/material";
import { deepPurple } from "@mui/material/colors";

const Home = () => {
  const [contests, setContests] = useState({
    current: [],
    upcoming: [],
    past: [],
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [projectFilter, setProjectFilter] = useState("All Projects");
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { mode, toggleMode } = useContext(ThemeContext);
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  useEffect(() => {
    apiClient
      .get("/cookie", { withCredentials: true })
      .then((res) => setUser(res.data))
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    apiClient
      .get("/contest")
      .then((res) => setContests(res.data))
      .catch((err) => console.error("Error fetching contests:", err));
  }, []);

  const handleLogout = async () => {
    try {
      await apiClient.post("/user/logout", {}, { withCredentials: true });
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      setUser(null);
      navigate("/");
    }
  };

  const handleSearch = (list) =>
    list.filter(
      (c) =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (projectFilter === "All Projects" || c.project_name === projectFilter)
    );

  const renderContests = (title, list) => {
    const filteredList = handleSearch(list);
    if (filteredList.length === 0) return null;

    return (
      <Box mt={4}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          {title}
        </Typography>
        {filteredList.map((contest) => (
          <Paper
            key={contest.id}
            elevation={2}
            onClick={() => navigate(`/contest/${contest.id}`)}
            sx={{
              p: 2,
              mb: 1,
              borderRadius: 2,
              cursor: "pointer",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transition: "all 0.3s",
              "&:hover": { backgroundColor: "#4a77f1" },
            }}
          >
            <Typography fontWeight={600}>{contest.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              {contest.start_date} - {contest.end_date}
            </Typography>
          </Paper>
        ))}
      </Box>
    );
  };

  return (
    <Box sx={{ minHeight: "100vh", pb: 10 }}>
      <AppBar position="static" sx={{ bgcolor: "#0066cc" }}>
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Typography variant="h6" fontWeight="bold">
            Editathons
          </Typography>

          <Box display="flex" alignItems="center" gap={2}>
            {user ? (
              <>
                <Tooltip title="Profile">
                  <IconButton
                    onClick={handleMenuOpen}
                    size="small"
                    sx={{ ml: 2 }}
                  >
                    <Avatar sx={{ bgcolor: deepPurple[500] }}>
                      <Avatar sx={{ bgcolor: deepPurple[500] }}>
                        {user?.username
                          ? user.username.charAt(0).toUpperCase()
                          : "?"}
                      </Avatar>
                    </Avatar>
                  </IconButton>
                </Tooltip>

                <Menu
                  anchorEl={anchorEl}
                  open={open}
                  onClose={handleMenuClose}
                  onClick={handleMenuClose}
                  transformOrigin={{ horizontal: "right", vertical: "top" }}
                  anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                >
                  <MenuItem onClick={() => navigate("/dashboard")}>
                    Dashboard
                  </MenuItem>
                  <Divider />
                  <MenuItem onClick={handleLogout}>Logout</MenuItem>
                </Menu>
              </>
            ) : (
              <Button
                color="inherit"
                startIcon={<Login />}
                onClick={() => navigate("/login")}
              >
                Log In
              </Button>
            )}

            <Tooltip
              title={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
            >
              <IconButton color="inherit" onClick={toggleMode} sx={{ ml: 1 }}>
                {mode === "light" ? <Brightness4 /> : <Brightness7 />}
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Main Container */}
      <Container
        maxWidth="md"
        component={motion.div}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Filters */}
        <Paper elevation={1} sx={{ mt: 4, p: 3, borderRadius: 3 }}>
          <Typography variant="h6" gutterBottom>
            Find Contests
          </Typography>
          <Box display="flex" flexWrap="wrap" gap={2}>
            <TextField
              label="Search contests..."
              fullWidth
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <FormControl sx={{ minWidth: 180 }}>
              <InputLabel>Project Type</InputLabel>
              <Select
                value={projectFilter}
                label="Project Type"
                onChange={(e) => setProjectFilter(e.target.value)}
              >
                <MenuItem value="All Projects">All Projects</MenuItem>
                <MenuItem value="Wikipedia">Wikipedia</MenuItem>
                <MenuItem value="Wikimedia">Wikimedia</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Paper>

        {/* Contest Sections */}
        {handleSearch([
          ...contests.current,
          ...contests.upcoming,
          ...contests.past,
        ]).length === 0 ? (
          <Box mt={5}>
            <Typography variant="h6">Contests</Typography>
            <Typography color="text.secondary">No contests found.</Typography>
          </Box>
        ) : (
          <>
            {renderContests("Current Contests", contests.current)}
            {renderContests("Upcoming Contests", contests.upcoming)}
            {renderContests("Past Contests", contests.past)}
          </>
        )}
      </Container>

      {/* Floating Action Button */}
      {user && (
        <Fab
          color="primary"
          aria-label="add"
          sx={{ position: "fixed", bottom: 24, right: 24 }}
          onClick={() => navigate("/create-contest")}
        >
          <AddIcon />
        </Fab>
      )}
    </Box>
  );
};

export default Home;
