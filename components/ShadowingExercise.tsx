"use client";

import { useState, useEffect } from 'react';
import { useAzureSpeech } from '@/hooks/useAzureSpeech';
import { useOpenAIFeedback } from '@/hooks/useOpenAIFeedback';
import { useGenerateSentences, type Sentence } from '@/hooks/useGenerateSentences';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Mic, Play, Trophy, ChevronLeft, ChevronRight, Sparkles, Settings, LogOut } from 'lucide-react';
import { AuthUser } from '@/hooks/useFaceAuth';

interface ShadowingExerciseProps {
    user?: AuthUser | null;
    onLogout?: () => void;
}

export default function ShadowingExercise({ user, onLogout }: ShadowingExerciseProps) {
    const { speak, startShadowing, assessment, isLoading, error, clearError, recognizedText } = useAzureSpeech();
    const { getFeedback, feedback, translatedFeedback, isLoading: feedbackLoading, isTranslating, error: feedbackError, clearFeedback, translateFeedback } = useOpenAIFeedback();
    const { generateSentences, sentences, isLoading: generatingLoading, error: generationError, clearError: clearGenerationError } = useGenerateSentences();

    const [current, setCurrent] = useState(0);
    const [showScore, setShowScore] = useState(false);
    const [showTranslation, setShowTranslation] = useState(false);
    const [showSettings, setShowSettings] = useState(true);
    const [objective, setObjective] = useState('');
    const [level, setLevel] = useState('A1');
    const [quantity, setQuantity] = useState(5);

    const handleGenerateSentences = async () => {
        if (!objective.trim()) {
            alert('Please enter a learning objective');
            return;
        }
        await generateSentences(objective, level, quantity);
        setShowSettings(false);
        setCurrent(0);
    };

    const handleNext = () => {
        if (current < sentences.length - 1) {
            setCurrent(current + 1);
            setShowScore(false);
        }
    };

    const handlePrev = () => {
        if (current > 0) {
            setCurrent(current - 1);
            setShowScore(false);
        }
    };

    const handleSpeak = async () => {
        if (sentences[current]) {
            await speak(sentences[current].text);
        }
    };

    const handleShadowing = async () => {
        setShowScore(false);
        if (sentences[current]) {
            await startShadowing(sentences[current].text);
            setShowScore(true);
        }
    };

    const handleGetFeedback = async () => {
        if (assessment && recognizedText && sentences[current]) {
            await getFeedback(
                sentences[current].text,
                recognizedText,
                {
                    accuracyScore: assessment.accuracyScore,
                    fluencyScore: assessment.fluencyScore,
                    prosodyScore: assessment.prosodyScore,
                    completenessScore: assessment.completenessScore,
                    pronunciationScore: assessment.pronunciationScore,
                }
            );
            setShowTranslation(false);
        }
    };

    const handleTranslateFeedback = async () => {
        if (feedback) {
            await translateFeedback(feedback, 'es');
            setShowTranslation(true);
        }
    };

    const handleChangeObjective = () => {
        setShowSettings(true);
        setCurrent(0);
        setShowScore(false);
    };

    // Mostrar panel de configuración si no hay frases
    if (showSettings || sentences.length === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-4">
                {/* Header con usuario */}
                {user && (
                    <div className="max-w-2xl mx-auto mb-6 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-800">{user.name}</p>
                                <p className="text-xs text-gray-500">{user.email}</p>
                            </div>
                        </div>
                        {onLogout && (
                            <Button
                                onClick={onLogout}
                                variant="outline"
                                size="sm"
                                className="text-red-600 border-red-200 hover:bg-red-50"
                            >
                                <LogOut className="h-4 w-4 mr-1" />
                                Logout
                            </Button>
                        )}
                    </div>
                )}

                <Card className="p-8 max-w-2xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-center mb-2">Shadowing Practice</h1>
                        <p className="text-center text-gray-600">Create your practice session with AI-generated sentences</p>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Learning Objective
                            </label>
                            <input
                                type="text"
                                placeholder="e.g., 'Ordering food at a restaurant', 'Job interview questions', 'Casual greetings'"
                                value={objective}
                                onChange={(e) => setObjective(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Level
                                </label>
                                <select
                                    value={level}
                                    onChange={(e) => setLevel(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="A1">A1 - Beginner</option>
                                    <option value="A2">A2 - Elementary</option>
                                    <option value="B1">B1 - Intermediate</option>
                                    <option value="B2">B2 - Upper-Intermediate</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Number of Sentences
                                </label>
                                <select
                                    value={quantity}
                                    onChange={(e) => setQuantity(parseInt(e.target.value))}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value={3}>3 sentences</option>
                                    <option value={5}>5 sentences</option>
                                    <option value={10}>10 sentences</option>
                                </select>
                            </div>
                        </div>

                        {generationError && (
                            <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                                <p className="text-red-700 font-semibold">Error</p>
                                <p className="text-red-600 text-sm mt-1">{generationError}</p>
                            </div>
                        )}

                        <button
                            onClick={handleGenerateSentences}
                            disabled={generatingLoading}
                            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2"
                        >
                            <Sparkles className="h-5 w-5" />
                            {generatingLoading ? 'Generating sentences...' : 'Generate Practice Sentences'}
                        </button>
                    </div>
                </Card>
            </div>
        );
    }

    // Vista de práctica con frases generadas
    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-4">
            {/* Header con usuario */}
            {user && (
                <div className="max-w-2xl mx-auto mb-6 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-gray-800">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                    </div>
                    {onLogout && (
                        <Button
                            onClick={onLogout}
                            variant="outline"
                            size="sm"
                            className="text-red-600 border-red-200 hover:bg-red-50"
                        >
                            <LogOut className="h-4 w-4 mr-1" />
                            Logout
                        </Button>
                    )}
                </div>
            )}

            <Card className="p-8 max-w-2xl mx-auto">
                <div className="mb-6 flex justify-between items-start">
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold text-center mb-2">Shadowing Practice</h1>
                        <p className="text-center text-gray-600">
                            Objective: <span className="font-semibold text-blue-600">{objective}</span>
                        </p>
                        <p className="text-center text-gray-600">
                            Level: <span className="font-semibold text-blue-600">{sentences[current]?.level}</span>
                        </p>
                    </div>
                    <button
                        onClick={handleChangeObjective}
                        className="p-2 hover:bg-gray-200 rounded-lg transition"
                        title="Change objective"
                    >
                        <Settings className="h-5 w-5 text-gray-600" />
                    </button>
                </div>

                <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-8 mb-8">
                    <div className="text-center">
                        <p className="text-gray-500 mb-2">Sentence {current + 1} of {sentences.length}</p>
                        <div className="text-3xl mb-4 text-center font-medium text-gray-800">
                            &quot;{sentences[current]?.text}&quot;
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-4 mb-8">
                    <div className="flex gap-4 justify-center">
                        <Button
                            onClick={handleSpeak}
                            size="lg"
                            variant="outline"
                            className="flex-1"
                        >
                            <Play className="mr-2 h-5 w-5" /> Listen (TTS)
                        </Button>

                        <Button
                            onClick={handleShadowing}
                            size="lg"
                            disabled={isLoading}
                            className="flex-1"
                        >
                            <Mic className="mr-2 h-5 w-5" />
                            {isLoading ? 'Recording...' : 'Record & Evaluate'}
                        </Button>
                    </div>
                </div>

                {error && (
                    <div className="mt-6 p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-red-800 font-semibold">Error</p>
                                <p className="text-red-700 text-sm mt-1">{error instanceof Error ? error.message : String(error)}</p>
                            </div>
                            <button
                                onClick={clearError}
                                className="text-red-600 hover:text-red-800 font-bold"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                )}

                {assessment && showScore && (
                    <div className="mt-8 p-6 bg-green-50 border-2 border-green-200 rounded-xl">
                        <div className="flex items-center gap-3 mb-4">
                            <Trophy className="text-3xl text-yellow-500" />
                            <h3 className="text-xl font-bold">Your Score!</h3>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-lg">
                            <div className="bg-white p-3 rounded">
                                <p className="text-gray-600">Accuracy</p>
                                <p className="text-2xl font-bold text-green-600">{Math.round(assessment.accuracyScore)}%</p>
                            </div>
                            <div className="bg-white p-3 rounded">
                                <p className="text-gray-600">Fluency</p>
                                <p className="text-2xl font-bold text-green-600">{Math.round(assessment.fluencyScore)}%</p>
                            </div>
                            {assessment.prosodyScore !== undefined && (
                                <div className="bg-white p-3 rounded">
                                    <p className="text-gray-600">Prosody</p>
                                    <p className="text-2xl font-bold text-green-600">{Math.round(assessment.prosodyScore)}%</p>
                                </div>
                            )}
                            {assessment.completenessScore !== undefined && (
                                <div className="bg-white p-3 rounded">
                                    <p className="text-gray-600">Completeness</p>
                                    <p className="text-2xl font-bold text-green-600">{Math.round(assessment.completenessScore)}%</p>
                                </div>
                            )}
                        </div>
                        <div className="mt-4 p-3 bg-white rounded">
                            <p className="text-gray-600 mb-1">Overall Score</p>
                            <p className="text-3xl font-bold text-blue-600">{Math.round(assessment.pronunciationScore)}%</p>
                        </div>

                        <button
                            onClick={handleGetFeedback}
                            disabled={feedbackLoading}
                            className="mt-4 w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center gap-2"
                        >
                            <Sparkles className="h-5 w-5" />
                            {feedbackLoading ? 'Getting AI Feedback...' : 'Get AI Feedback'}
                        </button>

                        {feedback && (
                            <div className="mt-4 p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-lg">
                                <h4 className="font-semibold text-purple-900 mb-2">
                                    {showTranslation ? 'Feedback (Spanish)' : 'AI Feedback:'}
                                </h4>
                                <p className="text-gray-700 text-sm leading-relaxed">
                                    {showTranslation && translatedFeedback ? translatedFeedback : feedback}
                                </p>
                                <div className="mt-3 flex gap-2">
                                    {!showTranslation && (
                                        <button
                                            onClick={handleTranslateFeedback}
                                            disabled={isTranslating}
                                            className="text-sm bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-medium py-1 px-3 rounded"
                                        >
                                            {isTranslating ? 'Translating...' : 'Translate to Spanish'}
                                        </button>
                                    )}
                                    {showTranslation && (
                                        <button
                                            onClick={() => setShowTranslation(false)}
                                            className="text-sm bg-gray-500 hover:bg-gray-600 text-white font-medium py-1 px-3 rounded"
                                        >
                                            Show English
                                        </button>
                                    )}
                                    <button
                                        onClick={clearFeedback}
                                        className="mt-0 text-sm text-purple-600 hover:text-purple-800 font-medium py-1 px-3"
                                    >
                                        Clear
                                    </button>
                                </div>
                            </div>
                        )}

                        {feedbackError && (
                            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-red-700 text-sm">{feedbackError}</p>
                            </div>
                        )}
                    </div>
                )}

                <div className="flex justify-between items-center mt-8 gap-4">
                    <Button
                        onClick={handlePrev}
                        disabled={current === 0}
                        variant="outline"
                        size="lg"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </Button>

                    <div className="text-center flex-1">
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-blue-600 transition-all duration-300"
                                style={{ width: `${((current + 1) / sentences.length) * 100}%` }}
                            />
                        </div>
                    </div>

                    <Button
                        onClick={handleNext}
                        disabled={current === sentences.length - 1}
                        variant="outline"
                        size="lg"
                    >
                        <ChevronRight className="h-5 w-5" />
                    </Button>
                </div>
            </Card>
        </div>
    );
}