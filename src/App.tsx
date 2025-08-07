import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Header from './components/layout/Header';
import LandingPage from './components/pages/LandingPage';
import Dashboard from './components/pages/Dashboard';
import AuthModal from './components/auth/AuthModal';
import { User } from './types';
import { authService } from './services/auth';

function App() {
  const { t } = useTranslation();
  const [user, setUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [isLoading, setIsLoading] = useState(true);

  // Check for stored authentication on app load
  useEffect(() => {
    const checkStoredAuth = () => {
      try {
        const storedUser = authService.getStoredAuth();
        if (storedUser) {
          setUser(storedUser);
        }
      } catch (error) {
        console.error('Failed to check stored authentication:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkStoredAuth();
  }, []);

  // Auto-refresh token periodically
  useEffect(() => {
    if (user) {
      const refreshInterval = setInterval(() => {
        if (!authService.refreshToken()) {
          // Token refresh failed, user needs to re-authenticate
          handleLogout();
        }
      }, 30 * 60 * 1000); // Refresh every 30 minutes

      return () => clearInterval(refreshInterval);
    }
  }, [user]);
  const handleLogin = async (email: string, password: string) => {
    try {
      const authenticatedUser = await authService.login(email, password);
      setUser(authenticatedUser);
      setShowAuthModal(false);
      
      // Show success message
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      toast.textContent = t('auth.messages.loginSuccess');
      document.body.appendChild(toast);
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
    } catch (error) {
      console.error('Login error:', error);
      
      // Show error message
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      toast.textContent = error.message || t('auth.messages.loginFailed');
      document.body.appendChild(toast);
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 5000);
    }
  };

  const handleSignup = async (email: string, password: string, name: string) => {
    try {
      const newUser = await authService.signup(email, password, name);
      setUser(newUser);
      setShowAuthModal(false);
      
      // Show success message
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      toast.textContent = t('auth.messages.accountCreated');
      document.body.appendChild(toast);
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
    } catch (error) {
      console.error('Signup error:', error);
      
      // Show error message
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      toast.textContent = error.message || t('auth.messages.accountCreationFailed');
      document.body.appendChild(toast);
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 5000);
    }
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    
    // Show logout confirmation
    const toast = document.createElement('div');
    toast.className = 'fixed top-4 right-4 bg-blue-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
    toast.textContent = 'Successfully logged out';
    document.body.appendChild(toast);
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast);
      }
    }, 3000);
  };

  const openAuthModal = (mode: 'login' | 'signup') => {
    // If user is already authenticated, redirect to dashboard
    if (user) {
      return;
    }
    
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        user={user} 
        onLogin={() => openAuthModal('login')}
        onLogout={handleLogout}
      />
      
      {user ? (
        <Dashboard user={user} />
      ) : (
        <LandingPage onGetStarted={() => openAuthModal('signup')} />
      )}

      {showAuthModal && (
        <AuthModal
          mode={authMode}
          onClose={() => setShowAuthModal(false)}
          onLogin={handleLogin}
          onSignup={handleSignup}
          onSwitchMode={(mode) => setAuthMode(mode)}
        />
      )}
    </div>
  );
}

export default App;