"use client";

import { useEffect, useRef, useState } from 'react';
import { Loader, AlertCircle } from 'lucide-react';

interface FaceDetectionProps {
  onFaceDetected: (descriptor: Float32Array | number[]) => void;
  cameraRef: React.RefObject<HTMLVideoElement | null>;
  onAuthenticated?: (success: boolean) => void;
  mode: 'login' | 'register';
}

declare global {
  interface Window {
    faceapi: any;
  }
}

export default function FaceDetection({
  onFaceDetected,
  cameraRef,
  onAuthenticated,
  mode,
}: FaceDetectionProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [detectionCount, setDetectionCount] = useState(0);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const modelsLoadedRef = useRef(false);

  // Cargar modelos de face-api
  useEffect(() => {
    const loadModels = async () => {
      try {
        // Cargar desde CDN si no está disponible localmente
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js';
        script.async = true;
        script.onload = async () => {
          try {
            // Cargar modelos
            const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';

            if (window.faceapi) {
              await Promise.all([
                window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                window.faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
                window.faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
              ]);

              modelsLoadedRef.current = true;
              setIsLoading(false);
              startCamera();
            }
          } catch (err) {
            console.error('Error loading face-api models:', err);
            setError('Failed to load face recognition models');
            setIsLoading(false);
          }
        };
        script.onerror = () => {
          setError('Failed to load face recognition library');
          setIsLoading(false);
        };
        document.head.appendChild(script);
      } catch (err) {
        setError('Failed to initialize face recognition');
        setIsLoading(false);
      }
    };

    loadModels();

    return () => {
      stopCamera();
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });

      if (cameraRef.current) {
        cameraRef.current.srcObject = stream;
        cameraRef.current.onloadedmetadata = () => {
          cameraRef.current?.play();
          startFaceDetection();
        };
      }
    } catch (err) {
      setError('Unable to access camera. Please check permissions.');
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    if (cameraRef.current && cameraRef.current.srcObject) {
      const tracks = (cameraRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
  };

  const startFaceDetection = () => {
    if (!modelsLoadedRef.current || !window.faceapi) {
      return;
    }

    detectionIntervalRef.current = setInterval(async () => {
      if (!cameraRef.current) return;

      try {
        const detections = await window.faceapi.detectAllFaces(
          cameraRef.current,
          new window.faceapi.TinyFaceDetectorOptions()
        ).withFaceLandmarks().withFaceDescriptors();

        if (detections.length > 0) {
          const detection = detections[0];
          const descriptor = detection.descriptor;

          setFaceDetected(true);
          setDetectionCount(prev => prev + 1);

          if (mode === 'register' && detectionCount >= 5) {
            // En modo registro, tomar el promedio de varios frames
            onFaceDetected(descriptor);
            if (detectionIntervalRef.current) {
              clearInterval(detectionIntervalRef.current);
            }
          } else if (mode === 'login' && detectionCount >= 10) {
            // En modo login, esperar a más frames para mayor precisión
            onFaceDetected(descriptor);
            if (onAuthenticated) {
              onAuthenticated(true);
            }
            if (detectionIntervalRef.current) {
              clearInterval(detectionIntervalRef.current);
            }
          }
        } else {
          setFaceDetected(false);
          setDetectionCount(0);
        }
      } catch (err) {
        console.error('Error detecting face:', err);
      }
    }, 100);
  };

  return (
    <div className="w-full">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader className="h-8 w-8 text-blue-600 animate-spin mb-2" />
          <p className="text-sm text-gray-600">Loading face recognition...</p>
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-700 font-semibold text-sm">Error</p>
            <p className="text-red-600 text-sm mt-1">{error}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
            <video
              ref={cameraRef}
              className="w-full h-full object-cover"
              playsInline
              muted
            />

            {/* Overlay para guiar al usuario */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="border-2 border-blue-500 rounded-full w-48 h-48 opacity-50"></div>
            </div>

            {/* Indicador de detección */}
            {faceDetected && (
              <div className="absolute top-4 left-4 bg-green-500 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                <span className="text-xl">✓</span>
                <span className="text-sm font-semibold">Face detected</span>
              </div>
            )}

            {/* Indicador de progreso */}
            {mode === 'login' && (
              <div className="absolute bottom-4 left-4 right-4">
                <div className="bg-white bg-opacity-80 rounded-lg px-4 py-2">
                  <p className="text-xs text-gray-600 mb-1">Recognition progress:</p>
                  <div className="w-full bg-gray-300 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min((detectionCount / 10) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div className="absolute bottom-4 left-4 right-4">
                <div className="bg-white bg-opacity-80 rounded-lg px-4 py-2">
                  <p className="text-xs text-gray-600 mb-1">Capture progress:</p>
                  <div className="w-full bg-gray-300 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min((detectionCount / 5) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <p className="text-sm text-gray-600 text-center">
            {!faceDetected
              ? 'Please position your face in the center of the circle'
              : mode === 'register'
              ? 'Capturing your face... Move slightly for better results'
              : 'Authenticating... Please stay still'}
          </p>
        </div>
      )}
    </div>
  );
}

