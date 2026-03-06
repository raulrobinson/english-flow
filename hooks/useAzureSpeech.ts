"use client";

import { useState, useRef, useCallback } from 'react';
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';

type AssessmentResult = {
    accuracyScore: number;
    fluencyScore: number;
    prosodyScore?: number;
    completenessScore?: number;
    pronunciationScore: number;
    words: any[];
};

type ErrorType = {
    message: string;
    code?: string;
};

export function useAzureSpeech() {
    const [isLoading, setIsLoading] = useState(false);
    const [assessment, setAssessment] = useState<AssessmentResult | null>(null);
    const [error, setError] = useState<ErrorType | null>(null);
    const [recognizedText, setRecognizedText] = useState<string>('');
    const synthesizerRef = useRef<sdk.SpeechSynthesizer | null>(null);
    const recognizerRef = useRef<sdk.SpeechRecognizer | null>(null);

    // Obtener token seguro
    const getToken = useCallback(async () => {
        try {
            const res = await fetch('/api/get-speech-token');

            if (!res.ok) {
                throw new Error('Failed to get speech token');
            }

            const data = await res.json();

            if (data.error) {
                throw new Error(data.error);
            }

            return { token: data.token, region: data.region };
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error';
            setError({ message: errorMessage });
            throw err;
        }
    }, []);

    // TTS - Reproducir frase
    const speak = useCallback(async (text: string, voice = 'en-US-AvaMultilingualNeural') => {
        try {
            setError(null);
            const { token, region } = await getToken();
            const speechConfig = sdk.SpeechConfig.fromAuthorizationToken(token, region);
            speechConfig.speechSynthesisVoiceName = voice;

            const audioConfig = sdk.AudioConfig.fromDefaultSpeakerOutput();
            const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);
            synthesizerRef.current = synthesizer;

            synthesizer.speakTextAsync(
                text,
                (result) => {
                    if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
                        console.log("Speech synthesis completed");
                    } else if (result.reason === sdk.ResultReason.Canceled) {
                        setError({
                            message: "Speech synthesis failed. Please try again.",
                        });
                    }
                    synthesizer.close();
                },
                (err) => {
                    console.error("Speech synthesis error:", err);
                    setError({ message: "Microphone or speaker error" });
                    synthesizer.close();
                }
            );
        } catch (err) {
            console.error("Error in speak:", err);
            setError({
                message: err instanceof Error ? err.message : 'Error during speech synthesis'
            });
        }
    }, [getToken]);

    // Shadowing + Assessment (el más potente)
    const startShadowing = useCallback(async (referenceText: string) => {
        try {
            setIsLoading(true);
            setError(null);
            setAssessment(null);

            const { token, region } = await getToken();

            const speechConfig = sdk.SpeechConfig.fromAuthorizationToken(token, region);
            speechConfig.speechRecognitionLanguage = "en-US";

            const audioConfig = sdk.AudioConfig.fromDefaultMicrophoneInput();
            const recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);

            // Configuración de Pronunciation Assessment
            const pronunciationConfig = new sdk.PronunciationAssessmentConfig(
                referenceText,
                sdk.PronunciationAssessmentGradingSystem.HundredMark,
                sdk.PronunciationAssessmentGranularity.Phoneme,
                true
            );
            pronunciationConfig.applyTo(recognizer);

            recognizer.recognizeOnceAsync(
                (result) => {
                    if (result.reason === sdk.ResultReason.RecognizedSpeech) {
                        try {
                            const pronResult = sdk.PronunciationAssessmentResult.fromResult(result);
                            setRecognizedText(result.text);
                            setAssessment({
                                accuracyScore: pronResult.accuracyScore,
                                fluencyScore: pronResult.fluencyScore,
                                prosodyScore: pronResult.prosodyScore,
                                completenessScore: pronResult.completenessScore,
                                pronunciationScore: pronResult.pronunciationScore,
                                words: [],
                            });
                            setError(null);
                        } catch (parseErr) {
                            console.error("Error parsing pronunciation result:", parseErr);
                            setError({ message: "Error processing pronunciation assessment" });
                        }
                    } else if (result.reason === sdk.ResultReason.NoMatch) {
                        setError({ message: "No speech recognized. Please try again." });
                    } else if (result.reason === sdk.ResultReason.Canceled) {
                        setError({
                            message: "Speech recognition failed. Please check your microphone and try again."
                        });
                    }
                    setIsLoading(false);
                    recognizer.close();
                },
                (err: any) => {
                    console.error("Speech recognition error:", err);
                    setError({
                        message: typeof err === 'string' ? err : (err?.message || 'Microphone error or connection issue')
                    });
                    setIsLoading(false);
                    recognizer.close();
                }
            );

            recognizerRef.current = recognizer;
        } catch (err) {
            console.error("Error in startShadowing:", err);
            setError({
                message: err instanceof Error ? err.message : 'Failed to start recording'
            });
            setIsLoading(false);
        }
    }, [getToken]);

    const stopAll = useCallback(() => {
        if (synthesizerRef.current) {
            try {
                synthesizerRef.current.close();
            } catch (e) {
                console.error("Error closing synthesizer:", e);
            }
        }
        if (recognizerRef.current) {
            try {
                recognizerRef.current.close();
            } catch (e) {
                console.error("Error closing recognizer:", e);
            }
        }
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        speak,
        startShadowing,
        assessment,
        isLoading,
        stopAll,
        error,
        clearError,
        recognizedText
    };
}