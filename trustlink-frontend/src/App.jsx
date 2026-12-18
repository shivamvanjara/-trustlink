import Demo from './pages/Demo';
import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainDashboard from './MainDashboard';
import Auth from './pages/Auth';
import HomePage from './pages/HomePage';
import AboutUs from './pages/AboutUs';
import HowItWorks from './pages/HowItWorks';
import FutureScope from './pages/FutureScope';
import { SOCKET_URL } from './apiConfig';

function App() {
  const [role, setRole] = useState('seeker');
  const [user, setUser] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (user && !socket) {
      const newSocket = io(SOCKET_URL);
      newSocket.emit('join_user_room', user._id.toString());
      setSocket(newSocket);
    } else if (!user && socket) {
      socket.disconnect();
      setSocket(null);
    }
  }, [user, socket]);

  const handleSignOut = () => {
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
    setUser(null);
  };

  return (
    <Routes>
      <Route path="/demo" element={<Demo />} />
      <Route path="/" element={<HomePage user={user} />} />
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Auth user={user} setUser={setUser} role={role} setRole={setRole} />
          )
        }
      />
      <Route
        path="/dashboard"
        element={
          user ? (
            <MainDashboard
              role={role}
              user={user}
              setUser={setUser}
              socket={socket}
              onSignOut={handleSignOut}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route path="/about" element={<AboutUs user={user} />} />
      <Route path="/how-it-works" element={<HowItWorks user={user} />} />
      <Route path="/future-scope" element={<FutureScope user={user} />} />
    </Routes>
  );
}

export default App;
