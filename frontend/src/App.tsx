import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import './App.css'; // Assuming you have some basic styling here

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        {/* Route for candidate details */}
        <Route path="/candidate/:id" element={<ProfilePage />} /> 
      </Routes>
    </Router>
  );
};

export default App;