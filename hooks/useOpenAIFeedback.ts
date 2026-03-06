"use client";

import { useState, useCallback } from 'react';

type AssessmentData = {
    accuracyScore: number;
    fluencyScore: number;
    prosodyScore?: number;
    completenessScore?: number;
    pronunciationScore: number;
};

type FeedbackResult = {
    feedback: string;
    success: boolean;
};

type TranslationResult = {
    translated: string;
    success: boolean;
};

export function useOpenAIFeedback() {
    const [isLoading, setIsLoading] = useState(false);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [translatedFeedback, setTranslatedFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isTranslating, setIsTranslating] = useState(false);

    const getFeedback = useCallback(
        async (
            referenceText: string,
            userTranscription: string,
            assessmentData: AssessmentData
        ) => {
            try {
                setIsLoading(true);
                setError(null);
                setFeedback(null);

                const response = await fetch('/api/get-pronunciation-feedback', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        text: referenceText,
                        userTranscription,
                        assessmentData,
                    }),
                });

                if (!response.ok) {
                    throw new Error('Failed to get feedback');
                }

                const data: FeedbackResult = await response.json();

                if (data.success && data.feedback) {
                    setFeedback(data.feedback);
                    return data.feedback;
                } else {
                    throw new Error('No feedback received');
                }
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Unknown error';
                setError(errorMessage);
                console.error('Error getting feedback:', err);
                return null;
            } finally {
                setIsLoading(false);
            }
        },
        []
    );

    const translateFeedback = useCallback(
        async (textToTranslate: string, targetLanguage: string = 'es') => {
            try {
                setIsTranslating(true);
                setError(null);

                const response = await fetch('/api/translate-feedback', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        text: textToTranslate,
                        targetLanguage,
                    }),
                });

                if (!response.ok) {
                    throw new Error('Failed to translate feedback');
                }

                const data: TranslationResult = await response.json();

                if (data.success && data.translated) {
                    setTranslatedFeedback(data.translated);
                    return data.translated;
                } else {
                    throw new Error('No translation received');
                }
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Unknown error';
                setError(errorMessage);
                console.error('Error translating feedback:', err);
                return null;
            } finally {
                setIsTranslating(false);
            }
        },
        []
    );

    const clearFeedback = useCallback(() => {
        setFeedback(null);
        setTranslatedFeedback(null);
        setError(null);
    }, []);

    return {
        getFeedback,
        feedback,
        translatedFeedback,
        isLoading,
        isTranslating,
        error,
        clearFeedback,
        translateFeedback,
    };
}

