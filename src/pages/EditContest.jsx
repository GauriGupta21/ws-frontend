import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiClient } from "./api";
import {
  Box,
  Button,
  TextField,
  Typography,
  Stack,
  Paper
} from "@mui/material";

const EditContest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    project_name: "",
    created_by: "",
    end_date: "",
    description: "",
    code_link: ""
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get(`/contest/${id}`).then((res) => {
      const contest = res.data;
      setFormData({
        name: contest.name || "",
        project_name: contest.project_name || "",
        created_by: contest.created_by || "",
        end_date: contest.end_date
          ? new Date(contest.end_date).toISOString().slice(0, 16)
          : "",
        description: contest.description || "",
        code_link: contest.code_link || ""
      });
      setLoading(false);
    });
  }, [id]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.put(`/contest/${id}`, {
        ...formData,
        end_date: new Date(formData.end_date)
      });
      navigate(`/contest/${id}`);
    } catch (err) {
      console.error("Error updating contest", err);
    }
  };

  if (loading) return <Typography>Loading...</Typography>;

  return (
    <Box maxWidth="700px" mx="auto" mt={4}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" mb={2}>✏️ Edit Contest</Typography>
        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label="Contest Name"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              required
            />
            <TextField
              label="Project Name"
              value={formData.project_name}
              onChange={(e) => handleChange("project_name", e.target.value)}
            />
            <TextField
              label="Hosted By"
              value={formData.created_by}
              onChange={(e) => handleChange("created_by", e.target.value)}
            />
            <TextField
              label="End Date"
              type="datetime-local"
              value={formData.end_date}
              onChange={(e) => handleChange("end_date", e.target.value)}
            />
            <TextField
              label="Description"
              value={formData.description}
              multiline
              minRows={3}
              onChange={(e) => handleChange("description", e.target.value)}
            />
            <TextField
              label="Code Repository Link"
              value={formData.code_link}
              onChange={(e) => handleChange("code_link", e.target.value)}
            />
            <Stack direction="row" spacing={2} mt={2}>
              <Button variant="outlined" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" variant="contained" color="primary">
                Save
              </Button>
            </Stack>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
};

export default EditContest;
