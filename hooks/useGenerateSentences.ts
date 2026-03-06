"use client";

import { useState, useCallback } from 'react';

export type Sentence = {
    id: number;
    text: string;
    level: string;
    objective: string;
};

type GenerationResult = {
    sentences: Sentence[];
    success: boolean;
    error?: string;
};

export function useGenerateSentences() {
    const [isLoading, setIsLoading] = useState(false);
    const [sentences, setSentences] = useState<Sentence[]>([]);
    const [error, setError] = useState<string | null>(null);

    const generateSentences = useCallback(
        async (
            objective: string,
            level: string = 'A1',
            quantity: number = 5
        ) => {
            try {
                setIsLoading(true);
                setError(null);
                setSentences([]);

                const response = await fetch('/api/generate-sentences', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        objective,
                        level,
                        quantity,
                    }),
                });

                if (!response.ok) {
                    throw new Error('Failed to generate sentences');
                }

                const data: GenerationResult = await response.json();

                if (data.success && data.sentences) {
                    setSentences(data.sentences);
                    return data.sentences;
                } else {
                    throw new Error(data.error || 'No sentences generated');
                }
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Unknown error';
                setError(errorMessage);
                console.error('Error generating sentences:', err);
                return null;
            } finally {
                setIsLoading(false);
            }
        },
        []
    );

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        generateSentences,
        sentences,
        isLoading,
        error,
        clearError,
    };
}

