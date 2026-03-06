"use client";

import { useState, useRef, useEffect } from 'react';
import { Camera, AlertCircle, Loader, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useFaceAuth, type AuthUser } from '@/hooks/useFaceAuth';
import FaceDetection from './FaceDetection';

interface LoginScreenProps {
  onLoginSuccess: (user: AuthUser) => void;
}

type Screen = 'menu' | 'login' | 'register' | 'loading';

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [screen, setScreen] = useState<Screen>('menu');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const { isAuthenticated, user, error, registerUser, authenticateWithFace, logout, getRegisteredUsers } = useFaceAuth();
  const [registeredUsers, setRegisteredUsers] = useState<AuthUser[]>([]);
  const [detectedFaceDescriptor, setDetectedFaceDescriptor] = useState<Float32Array | number[] | null>(null);
  const cameraRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setRegisteredUsers(getRegisteredUsers());
  }, [getRegisteredUsers]);

  // Si ya está autenticado
  if (isAuthenticated && user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full">
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 mx-auto mb-4 flex items-center justify-center">
              <span className="text-4xl font-bold text-white">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome back!</h2>
            <p className="text-gray-600 mb-1">{user.name}</p>
            <p className="text-sm text-gray-500 mb-6">{user.email}</p>

            <Button
              onClick={() => {
                logout();
                setScreen('menu');
              }}
              variant="outline"
              className="w-full"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>

            <Button
              onClick={() => onLoginSuccess(user)}
              className="w-full mt-3 bg-gradient-to-r from-blue-500 to-blue-600"
            >
              Continue to App
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Pantalla de menú principal
  if (screen === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 mx-auto mb-4 flex items-center justify-center">
              <Camera className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">English Flow</h1>
            <p className="text-gray-600">Sign in with Face Recognition</p>
          </div>

          <div className="space-y-3">
            {registeredUsers.length > 0 ? (
              <>
                <Button
                  onClick={() => setScreen('login')}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                  size="lg"
                >
                  <Camera className="mr-2 h-4 w-4" />
                  Login with Face ID
                </Button>
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">or</span>
                  </div>
                </div>
              </>
            ) : null}

            <Button
              onClick={() => {
                setScreen('register');
                setName('');
                setEmail('');
              }}
              variant="outline"
              className="w-full text-blue-600 border-blue-300"
              size="lg"
            >
              <Camera className="mr-2 h-4 w-4" />
              {registeredUsers.length > 0 ? 'Add New Face' : 'Register with Face ID'}
            </Button>
          </div>

          {registeredUsers.length > 0 && (
            <div className="mt-8 pt-6 border-t">
              <p className="text-xs text-gray-600 font-semibold mb-3">REGISTERED USERS</p>
              <div className="space-y-2">
                {registeredUsers.map(u => (
                  <div key={u.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    );
  }

  // Pantalla de login
  if (screen === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
        <Card className="p-8 max-w-2xl w-full">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Face Recognition Login</h2>
            <p className="text-gray-600 text-sm mt-1">Look at the camera for 3-5 seconds</p>
          </div>

          <FaceDetection
            onFaceDetected={setDetectedFaceDescriptor}
            cameraRef={cameraRef}
            onAuthenticated={(success) => {
              if (success) {
                const currentUser = getRegisteredUsers().find(
                  u => u.lastLogin === Math.max(...getRegisteredUsers().map(u => u.lastLogin || 0))
                );
                if (currentUser) {
                  setScreen('menu');
                }
              }
            }}
            mode="login"
          />

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <Button
            onClick={() => setScreen('menu')}
            variant="outline"
            className="w-full mt-6"
          >
            Back to Menu
          </Button>
        </Card>
      </div>
    );
  }

  // Pantalla de registro
  if (screen === 'register') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
        <Card className="p-8 max-w-2xl w-full">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Register with Face ID</h2>
            <p className="text-gray-600 text-sm mt-1">Create your account using face recognition</p>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {!detectedFaceDescriptor ? (
            <>
              <p className="text-sm text-gray-600 mb-4">
                Please look at the camera to capture your face
              </p>
              <FaceDetection
                onFaceDetected={setDetectedFaceDescriptor}
                cameraRef={cameraRef}
                mode="register"
              />
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-700 font-semibold flex items-center gap-2">
                  <span className="text-xl">✓</span> Face captured successfully!
                </p>
              </div>

              <Button
                onClick={() => {
                  if (name && email && detectedFaceDescriptor) {
                    if (registerUser(name, email, detectedFaceDescriptor)) {
                      setScreen('menu');
                      setName('');
                      setEmail('');
                      setDetectedFaceDescriptor(null);
                      setRegisteredUsers(getRegisteredUsers());
                    }
                  }
                }}
                className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                disabled={!name || !email}
              >
                Complete Registration
              </Button>

              <Button
                onClick={() => {
                  setDetectedFaceDescriptor(null);
                }}
                variant="outline"
                className="w-full"
              >
                Capture Again
              </Button>
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <Button
            onClick={() => setScreen('menu')}
            variant="outline"
            className="w-full mt-6"
          >
            Back to Menu
          </Button>
        </Card>
      </div>
    );
  }

  return null;
}

