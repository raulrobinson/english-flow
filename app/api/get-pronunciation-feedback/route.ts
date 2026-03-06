import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const { text, userTranscription, assessmentData } = await request.json();

        const apiKey = process.env.AZURE_OPENAI_KEY;
        const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
        const deployment = process.env.AZURE_OPENAI_DEPLOYMENT;
        const apiVersion = process.env.AZURE_OPENAI_API_VERSION || '2024-02-15-preview';

        if (!apiKey || !endpoint || !deployment) {
            return NextResponse.json(
                { error: 'Missing Azure OpenAI credentials' },
                { status: 500 }
            );
        }

        const prompt = `You are an English pronunciation expert helping someone practice English.

Reference sentence: "${text}"
User's transcription: "${userTranscription}"
Assessment scores: ${JSON.stringify(assessmentData, null, 2)}

Provide constructive feedback in English:
1. Identify any pronunciation errors
2. Suggest improvements
3. Highlight what was done well
4. Give 2-3 specific tips for improvement

Keep the feedback concise (2-3 sentences max) and encouraging.`;

        const url = `${endpoint}/openai/deployments/${deployment}/chat/completions?api-version=${apiVersion}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': apiKey,
            },
            body: JSON.stringify({
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                temperature: 0.7,
                max_tokens: 500,
            }),
        });

        if (!response.ok) {
            const error = await response.text();
            console.error('Azure OpenAI API Error:', error);
            return NextResponse.json(
                { error: 'Failed to generate feedback from Azure OpenAI' },
                { status: response.status }
            );
        }

        const data = await response.json();
        const feedback = data.choices?.[0]?.message?.content || 'No feedback available';

        return NextResponse.json({
            feedback,
            success: true,
        });
    } catch (error) {
        console.error('Pronunciation Feedback Error:', error);
        return NextResponse.json(
            { error: 'Failed to generate feedback' },
            { status: 500 }
        );
    }
}
