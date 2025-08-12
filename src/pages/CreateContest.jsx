import React, { useState, useEffect } from "react";
import { apiClient } from "./api";
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";

const ContestCreatePage = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [juryInput, setJuryInput] = useState("");
  useEffect(() => {
    apiClient
      .get("/cookie", { withCredentials: true })
      .then((res) => setUser(res.data))
      .catch(() => setUser(null));
  }, []);
  const [formData, setFormData] = useState({
    name: "",
    code_link: "",
    project_name: "",
    description: "",
    start_date: "",
    end_date: "",
    rules: {
      article_namespace: "",
      user_role: "",
      custom_rules: "",
    },
    marks_setting_accepted: 1,
    marks_setting_rejected: 0,
    jury_members: [],
  });
  const validateStep = () => {
    let isValid = true;
    let newErrors = {};
  
    if (currentStep === 1) {
      if (!formData.name.trim()) {
        newErrors.name = "Contest name is required";
        isValid = false;
      }
      if (!formData.project_name.trim()) {
        newErrors.project_name = "Project is required";
        isValid = false;
      }
      if (!formData.start_date) {
        newErrors.start_date = "Start date is required";
        isValid = false;
      }
      if (!formData.end_date) {
        newErrors.end_date = "End date is required";
        isValid = false;
      }
    }
  
    if (currentStep === 2) {
      if (!formData.rules.user_role.trim()) {
        newErrors.user_role = "User role is required";
        isValid = false;
      }
    }
  
    if (currentStep === 3) {
      if (formData.marks_setting_accepted === null) {
        newErrors.marks_setting_accepted = "Value is required";
        isValid = false;
      }
      if (formData.marks_setting_rejected === null) {
        newErrors.marks_setting_rejected = "Value is required";
        isValid = false;
      }
    }
  
    if (currentStep === 4) {
      if (formData.jury_members.length === 0) {
        newErrors.jury_members = "At least one jury member is required";
        isValid = false;
      }
    }
  
    setError(newErrors);
    return isValid;
  };
  
  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes("rules.")) {
      const ruleProp = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        rules: {
          ...prev.rules,
          [ruleProp]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMarksChange = (type, value) => {
    setFormData((prev) => ({
      ...prev,
      [type]: parseInt(value) || 0,
    }));
  };

  const addJuryMember = () => {
    if (juryInput.trim() && !formData.jury_members.includes(juryInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        jury_members: [...prev.jury_members, juryInput.trim()],
      }));
      setJuryInput("");
    }
  };

  const removeJuryMember = (member) => {
    setFormData((prev) => ({
      ...prev,
      jury_members: prev.jury_members.filter((m) => m !== member),
    }));
  };

  const clearAllJuryMembers = () => {
    setFormData((prev) => ({
      ...prev,
      jury_members: [],
    }));
  };

  // const handleNext = () => {
    
  //     setCurrentStep(currentStep + 1);
    
  // };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    setLoading(true);
    setError("");
    try {
      const response = await apiClient.post("/contest", formData);
      setSuccess(true);
    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.error || "Failed to create contest");
      } else {
        setError("Failed to create contest");
      }
    } finally {
      setLoading(false);
    }
  };


  const navigateToHome = () => {
    window.location.href = "/";
  };

  if (success) {
    return (
      <Box
        sx={{
          p: 4,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          p: 4,
        }}
      >
        <Box mt={4}>
          <Typography variant="h4" gutterBottom>
            Success!
          </Typography>
          <Typography variant="body1">Contest created successfully</Typography>
          <Button variant="outlined" onClick={navigateToHome} sx={{ mt: 2 }}>
            Go to Home
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", px: 2 }}>
      {/* Header */}
      <Box>
        <Button
          onClick={navigateToHome}
          variant="contained"
          color="primary"
          sx={{
            backgroundColor: "#1976d2",
            color: "#fff",
            fontWeight: "bold",
            mt: 2,
            px: 3,
            py: 1,
            boxShadow: 2,
            "&:hover": {
              backgroundColor: "#1565c0",
            },
          }}
        >
          HOME
        </Button>
      </Box>

      {/* Main Content */}
      <Box>
        <Typography
          variant="h4"
          component="h1"
          gutterBottom
          sx={{ fontWeight: "bold", textAlign: "center", mt: 2 }}
        >
          New Editathon
        </Typography>

        <Box sx={{ borderBottom: 1, borderColor: "Boxider", mb: 2 }}>
          <Tabs
            value={currentStep - 1}
            onChange={(e, newValue) => setCurrentStep(newValue + 1)}
            variant="fullWidth"
            indicatorColor="primary"
          >
            <Tab label="INFO" />
            <Tab label="RULES" />
            <Tab label="MARKS" />
            <Tab label="JURY" />
          </Tabs>
        </Box>

        {/* Step 1: Info */}
        {currentStep === 1 && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h5" component="h2" gutterBottom>
              Contest Information
            </Typography>

            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                color: "black",
              }}
            >
              <TextField
                label="Name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Contest Name"
                error={!!error.name}
                helperText={error.name}
              />

              <TextField
                label="Code"
                name="code_link"
                value={formData.code_link}
                onChange={handleInputChange}
                placeholder="Code or Link"
              />

              <FormControl>
                <InputLabel>Project</InputLabel>
                <Select
                  name="project_name"
                  value={formData.project_name}
                  onChange={handleInputChange}
                  label="Project"
                >
                  <MenuItem value="">Select a project</MenuItem>
                  <MenuItem value="Wikipedia">Wikipedia</MenuItem>
                  <MenuItem value="Wikimedia">Wikimedia</MenuItem>
                </Select>
              </FormControl>

              <TextField
                label="Created By"
                value={user?.username || "unknown"}
                disabled
              />

              <TextField
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Contest Description"
                multiline
                rows={4}
              />

              <TextField
                label="Start Date"
                name="start_date"
                type="date"
                value={formData.start_date}
                onChange={handleDateChange}
                InputLabelProps={{ shrink: true }}
              />

              <TextField
                label="End Date"
                name="end_date"
                type="date"
                value={formData.end_date}
                onChange={handleDateChange}
                InputLabelProps={{ shrink: true }}
              />

              <Box
                sx={{ display: "flex", justifyContent: "space-between", mt: 3 }}
              >
                <Button
                  variant="outlined"
                  onClick={handleBack}
                  disabled={currentStep === 1}
                >
                  BACK
                </Button>
                <Button variant="contained" onClick={handleNext}>
                  NEXT
                </Button>
              </Box>
            </Box>
          </Box>
        )}

        {/* Step 2: Rules */}
        {currentStep === 2 && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h5" gutterBottom>
              Rule Settings
            </Typography>

            <FormControl fullWidth margin="normal">
              <InputLabel>Select Rule</InputLabel>
              <Select
                name="rules.article_namespace"
                value={formData.rules.article_namespace}
                onChange={handleInputChange}
                label="Select Rule"
              >
                <MenuItem value="">Select a rule</MenuItem>
                <MenuItem value="main">Article Namespace</MenuItem>
                <MenuItem value="user">User Role</MenuItem>
              </Select>
            </FormControl>

            {formData.rules.article_namespace && (
              <TextField
                label="Article Namespace"
                name="rules.article_namespace"
                value={formData.rules.article_namespace}
                onChange={handleInputChange}
                placeholder="main"
                fullWidth
                margin="normal"
              />
            )}

            <TextField
              label="User Role"
              name="rules.user_role"
              value={formData.rules.user_role}
              onChange={handleInputChange}
              placeholder="user"
              fullWidth
              margin="normal"
            />

            <TextField
              label="Custom Rules"
              name="rules.custom_rules"
              value={formData.rules.custom_rules}
              onChange={handleInputChange}
              placeholder="Enter custom rules..."
              multiline
              rows={3}
              fullWidth
              margin="normal"
            />

            <Box
              sx={{ display: "flex", justifyContent: "space-between", mt: 3 }}
            >
              <Button variant="outlined" onClick={handleBack}>
                BACK
              </Button>
              <Button variant="contained" onClick={handleNext}>
                NEXT
              </Button>
            </Box>
          </Box>
        )}

        {/* Step 3: Marks */}
        {currentStep === 3 && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h5" gutterBottom>
              Marks Settings
            </Typography>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1">Group Title</Typography>
              <TextField
                value="Accept the article?"
                fullWidth
                InputProps={{ readOnly: true }}
                variant="outlined"
                size="small"
              />
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1">Button Title</Typography>
              <TextField
                value="Yes"
                fullWidth
                InputProps={{ readOnly: true }}
                variant="outlined"
                size="small"
              />
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1">Value:</Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() =>
                    handleMarksChange(
                      "marks_setting_accepted",
                      formData.marks_setting_accepted - 1
                    )
                  }
                >
                  -
                </Button>
                <TextField
                  type="number"
                  value={formData.marks_setting_accepted}
                  onChange={(e) =>
                    handleMarksChange(
                      "marks_setting_accepted",
                      Number(e.target.value)
                    )
                  }
                  size="small"
                  sx={{ width: 80 }}
                />
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() =>
                    handleMarksChange(
                      "marks_setting_accepted",
                      formData.marks_setting_accepted + 1
                    )
                  }
                >
                  +
                </Button>
              </Box>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1">Action Description</Typography>
              <TextField
                value="accepted"
                fullWidth
                InputProps={{ readOnly: true }}
                variant="outlined"
                size="small"
              />
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1">Button Title</Typography>
              <TextField
                value="No"
                fullWidth
                InputProps={{ readOnly: true }}
                variant="outlined"
                size="small"
              />
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1">Value:</Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() =>
                    handleMarksChange(
                      "marks_setting_rejected",
                      formData.marks_setting_rejected - 1
                    )
                  }
                >
                  -
                </Button>
                <TextField
                  type="number"
                  value={formData.marks_setting_rejected}
                  onChange={(e) =>
                    handleMarksChange(
                      "marks_setting_rejected",
                      Number(e.target.value)
                    )
                  }
                  size="small"
                  sx={{ width: 80 }}
                />
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() =>
                    handleMarksChange(
                      "marks_setting_rejected",
                      formData.marks_setting_rejected + 1
                    )
                  }
                >
                  +
                </Button>
              </Box>
            </Box>

            <Box sx={{ mb: 4 }}>
              <Typography variant="subtitle1">Action Description</Typography>
              <TextField
                value="rejected"
                fullWidth
                InputProps={{ readOnly: true }}
                variant="outlined"
                size="small"
              />
            </Box>

            <Box
              sx={{
                backgroundColor: "#f5f5f5",
                p: 2,
                borderRadius: 2,
                mb: 4,
                border: "1px solid #ddd",
              }}
            >
              <Typography variant="h6">Preview</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Please pick all compulsory mark controls below to test the mark.
              </Typography>
              <Typography variant="subtitle1">Accept the article?</Typography>
              <Box sx={{ display: "flex", gap: 2, mt: 1 }}>
                <Button variant="contained" color="primary">
                  Yes
                </Button>
                <Button variant="contained" color="primary">
                  No
                </Button>
              </Box>
            </Box>

            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Button variant="outlined" onClick={handleBack}>
                BACK
              </Button>
              <Button variant="contained" onClick={handleNext}>
                NEXT
              </Button>
            </Box>
          </Box>
        )}

        {/* Step 4: Jury */}
        {currentStep === 4 && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h5" gutterBottom>
              Jury Settings
            </Typography>

            {/* Input for new jury member */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1">Add Jury Member:</Typography>
              <Box sx={{ display: "flex", gap: 2, mt: 1 }}>
                <TextField
                  value={juryInput}
                  onChange={(e) => setJuryInput(e.target.value)}
                  placeholder="Enter username"
                  size="small"
                  fullWidth
                />
                <Button variant="contained" onClick={addJuryMember}>
                  ADD
                </Button>
              </Box>
            </Box>

            {/* Jury member list */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6">Jury Members:</Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Total Jury Members: {formData.jury_members.length}
              </Typography>

              {formData.jury_members.length > 0 && (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1,
                    mb: 2,
                  }}
                >
                  {formData.jury_members.map((member, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        border: "1px solid #ddd",
                        borderRadius: 1,
                        p: 1,
                      }}
                    >
                      <Typography>{member}</Typography>
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        onClick={() => removeJuryMember(member)}
                      >
                        Remove
                      </Button>
                    </Box>
                  ))}
                  <Button
                    variant="outlined"
                    color="secondary"
                    onClick={clearAllJuryMembers}
                  >
                    CLEAR ALL JURY MEMBERS
                  </Button>
                </Box>
              )}
            </Box>

            {/* Error message */}
            {error && (
              <Typography color="error" sx={{ mb: 2 }}>
                {error}
              </Typography>
            )}

            {/* Form actions */}
            <Box
              sx={{ display: "flex", justifyContent: "space-between", mt: 3 }}
            >
              <Button variant="outlined" onClick={handleBack}>
                BACK
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? "CREATING..." : "SAVE"}
              </Button>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ContestCreatePage;
