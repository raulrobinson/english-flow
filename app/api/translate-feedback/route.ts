import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const { text, targetLanguage = 'es' } = await request.json();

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

        const languageMap: { [key: string]: string } = {
            'es': 'Spanish',
            'fr': 'French',
            'de': 'German',
            'it': 'Italian',
            'pt': 'Portuguese',
        };

        const targetLang = languageMap[targetLanguage] || 'Spanish';

        const prompt = `Translate the following feedback to ${targetLang}. Keep the same tone and meaning. Only provide the translation, no additional text.

Text to translate: "${text}"`;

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
                temperature: 0.3,
                max_tokens: 500,
            }),
        });

        if (!response.ok) {
            const error = await response.text();
            console.error('Azure OpenAI API Error:', error);
            return NextResponse.json(
                { error: 'Failed to translate feedback from Azure OpenAI' },
                { status: response.status }
            );
        }

        const data = await response.json();
        const translatedText = data.choices?.[0]?.message?.content || 'No translation available';

        return NextResponse.json({
            translated: translatedText,
            success: true,
        });
    } catch (error) {
        console.error('Translation Error:', error);
        return NextResponse.json(
            { error: 'Failed to translate feedback' },
            { status: 500 }
        );
    }
}

