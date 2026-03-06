"use client";

import { useState, useCallback, useEffect } from 'react';

export interface FaceData {
  userId: string;
  faceDescriptor: Float32Array | number[];
  timestamp: number;
  deviceInfo: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  faceDescriptors: (Float32Array | number[])[];
  createdAt: number;
  lastLogin?: number;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
}

const STORAGE_KEY = 'english_flow_users';
const AUTH_KEY = 'english_flow_auth';

export function useFaceAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    isLoading: false,
    error: null,
  });

  // Cargar usuario autenticado desde localStorage
  useEffect(() => {
    const checkExistingAuth = () => {
      try {
        const stored = localStorage.getItem(AUTH_KEY);
        if (stored) {
          const user = JSON.parse(stored);
          setAuthState({
            isAuthenticated: true,
            user,
            isLoading: false,
            error: null,
          });
        }
      } catch (error) {
        console.error('Error loading auth:', error);
      }
    };

    checkExistingAuth();
  }, []);

  // Guardar descriptor facial
  const saveFaceDescriptor = useCallback(
    (userId: string, faceDescriptor: Float32Array | number[]) => {
      try {
        const users = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        const userIndex = users.findIndex((u: AuthUser) => u.id === userId);

        if (userIndex >= 0) {
          users[userIndex].faceDescriptors.push(Array.from(faceDescriptor));
          users[userIndex].lastLogin = Date.now();
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
        return true;
      } catch (error) {
        console.error('Error saving face descriptor:', error);
        return false;
      }
    },
    []
  );

  // Registrar nuevo usuario con rostro
  const registerUser = useCallback(
    (
      name: string,
      email: string,
      faceDescriptor: Float32Array | number[]
    ): boolean => {
      try {
        const users = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

        // Verificar si el usuario ya existe
        if (users.some((u: AuthUser) => u.email === email)) {
          setAuthState(prev => ({
            ...prev,
            error: 'User already exists',
          }));
          return false;
        }

        const newUser: AuthUser = {
          id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name,
          email,
          faceDescriptors: [Array.from(faceDescriptor)],
          createdAt: Date.now(),
          lastLogin: Date.now(),
        };

        users.push(newUser);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(users));

        // Establecer como usuario autenticado
        localStorage.setItem(AUTH_KEY, JSON.stringify(newUser));
        setAuthState({
          isAuthenticated: true,
          user: newUser,
          isLoading: false,
          error: null,
        });

        return true;
      } catch (error) {
        console.error('Error registering user:', error);
        setAuthState(prev => ({
          ...prev,
          error: 'Registration failed',
        }));
        return false;
      }
    },
    []
  );

  // Autenticar con rostro
  const authenticateWithFace = useCallback(
    (faceDescriptor: Float32Array | number[], threshold: number = 0.6) => {
      try {
        const users = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

        if (users.length === 0) {
          setAuthState(prev => ({
            ...prev,
            error: 'No registered users found',
          }));
          return false;
        }

        // Función para calcular distancia euclidiana
        const euclideanDistance = (
          a: number[] | Float32Array,
          b: number[] | Float32Array
        ): number => {
          let sum = 0;
          for (let i = 0; i < Math.min(a.length, b.length); i++) {
            const diff = a[i] - b[i];
            sum += diff * diff;
          }
          return Math.sqrt(sum);
        };

        // Buscar el mejor match
        users.forEach((user: AuthUser) => {
          (user.faceDescriptors as (number[] | Float32Array)[]).forEach((descriptor) => {
            const distance = euclideanDistance(faceDescriptor, descriptor);
            if (!bestMatch || distance < bestMatch.distance) {
              bestMatch = { user, distance };
            }
          });
        });

        if (bestMatch && bestMatch.distance <= threshold) {
          const matchedUser = bestMatch.user;
          matchedUser.lastLogin = Date.now();

          // Actualizar en localStorage
          const updatedUsers = users.map((u: AuthUser) =>
            u.id === matchedUser.id ? matchedUser : u
          );
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUsers));

          // Establecer como autenticado
          localStorage.setItem(AUTH_KEY, JSON.stringify(matchedUser));
          setAuthState({
            isAuthenticated: true,
            user: matchedUser,
            isLoading: false,
            error: null,
          });

          return true;
        } else {
          setAuthState(prev => ({
            ...prev,
            error: 'Face not recognized. Please try again or register.',
          }));
          return false;
        }
      } catch (error) {
        console.error('Error authenticating:', error);
        setAuthState(prev => ({
          ...prev,
          error: 'Authentication failed',
        }));
        return false;
      }
    },
    []
  );

  // Logout
  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_KEY);
    setAuthState({
      isAuthenticated: false,
      user: null,
      isLoading: false,
      error: null,
    });
  }, []);

  // Obtener todos los usuarios registrados
  const getRegisteredUsers = useCallback((): AuthUser[] => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }, []);

  // Eliminar usuario
  const deleteUser = useCallback((userId: string): boolean => {
    try {
      const users = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const filtered = users.filter((u: AuthUser) => u.id !== userId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));

      // Si era el usuario autenticado, logout
      if (authState.user?.id === userId) {
        logout();
      }

      return true;
    } catch {
      return false;
    }
  }, [authState.user?.id, logout]);

  return {
    ...authState,
    registerUser,
    authenticateWithFace,
    logout,
    saveFaceDescriptor,
    getRegisteredUsers,
    deleteUser,
  };
}

