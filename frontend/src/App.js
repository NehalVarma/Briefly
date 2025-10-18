import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './components/Dashboard/Dashboard';
import CreateSummary from './components/Summary/CreateSummary';
import ViewSummaries from './components/Summary/ViewSummaries';
import SharedSummaries from './components/Summary/SharedSummaries';
import PrivateRoute from './components/PrivateRoute';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/create-summary"
            element={
              <PrivateRoute>
                <CreateSummary />
              </PrivateRoute>
            }
          />
          <Route
            path="/my-summaries"
            element={
              <PrivateRoute>
                <ViewSummaries />
              </PrivateRoute>
            }
          />
          <Route
            path="/shared-summaries"
            element={
              <PrivateRoute>
                <SharedSummaries />
              </PrivateRoute>
            }
          />
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
