import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiClient } from './api';
import { TextField, Button, Box, Typography, Paper, InputAdornment } from '@mui/material';
import { motion } from 'framer-motion';
import { Mail, Lock, LogIn } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    try {
      const res = await apiClient.post(
        '/user/login',
        { email, password },
        { withCredentials: true }
      );
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      px={2}
    >
      <Paper elevation={3} sx={{ maxWidth: 400, width: '100%', p: 4, borderRadius: 3 }}>
        <Box textAlign="center" mb={3}>
          <LogIn size={32} color="#1976d2" />
          <Typography variant="h5" fontWeight="bold" mt={1}>
            Welcome Back
          </Typography>
        </Box>

        {error && (
          <Typography color="error" mb={2} fontSize={14}>
            {error}
          </Typography>
        )}

        <TextField
          fullWidth
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          margin="normal"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Mail size={18} />
              </InputAdornment>
            ),
          }}
        />

        <TextField
          fullWidth
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          margin="normal"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Lock size={18} />
              </InputAdornment>
            ),
          }}
        />

        <Button
          fullWidth
          variant="contained"
          color="primary"
          sx={{ mt: 2, py: 1 }}
          onClick={handleLogin}
        >
          Login
        </Button>

        <Typography variant="body2" mt={3} textAlign="center">
          Not registered?{' '}
          <Link to="/register" style={{ color: '#1976d2', textDecoration: 'none', fontWeight: 500 }}>
            Register here
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Login;
