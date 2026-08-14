import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './store/store';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Hallway from './pages/Hallway';
import Room from './pages/Room';
import Profile from './pages/Profile';
import PrivateRoute from './components/PrivateRoute';
import { ThemeProvider } from './context/ThemeContext';
import Footer from './components/Footer';
import AIChat from './components/AIChat';

import Landing from './pages/Landing';

const AppContent = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <Router>
      <div className="min-h-screen" style={{ display: 'flex', flexDirection: 'column', background: 'var(--bg-dark)' }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
            <Route path="/" element={user ? <Hallway /> : <Landing />} />
            <Route path="/room/:id" element={<PrivateRoute><Room /></PrivateRoute>} />
          </Routes>
        </main>
        <Footer />
        <AIChat />
      </div>
    </Router>
  );
};

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </Provider>
  );
}

export default App;
