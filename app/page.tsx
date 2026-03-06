"use client";

import { useState } from 'react';
import ShadowingExercise from '@/components/ShadowingExercise';
import LoginScreen from '@/components/LoginScreen';
import { AuthUser } from '@/hooks/useFaceAuth';

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  if (!isAuthenticated) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return <ShadowingExercise user={currentUser} onLogout={handleLogout} />;
}


