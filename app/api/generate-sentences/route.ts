import { NextRequest, NextResponse } from 'next/server';

interface SentenceGenerationRequest {
    objective: string;
    level: string;
    quantity: number;
}

interface GeneratedSentence {
    id: number;
    text: string;
    level: string;
    objective: string;
}

export async function POST(request: NextRequest) {
    try {
        const body: SentenceGenerationRequest = await request.json();
        const { objective, level = 'A1', quantity = 5 } = body;

        if (!objective || !level) {
            return NextResponse.json(
                { error: 'Missing required fields', success: false },
                { status: 400 }
            );
        }

        const apiKey = process.env.AZURE_OPENAI_KEY;
        const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
        const deployment = process.env.AZURE_OPENAI_DEPLOYMENT;
        const apiVersion = process.env.AZURE_OPENAI_API_VERSION || '2024-02-15-preview';

        if (!apiKey || !endpoint || !deployment) {
            return NextResponse.json(
                { error: 'Missing Azure OpenAI credentials', success: false },
                { status: 500 }
            );
        }

        const prompt = `You are an English language teacher. Generate exactly ${quantity} English sentences for a shadowing exercise.

Requirements:
- Learning Objective: ${objective}
- Level: ${level} (A1=Beginner, A2=Elementary, B1=Intermediate, B2=Upper-Intermediate)
- Each sentence should be clear, natural, and suitable for pronunciation practice
- Sentences should progressively build on the objective
- Include variety in sentence structures

Format your response EXACTLY as a JSON array with this structure:
[
  {"id": 1, "text": "sentence here", "level": "${level}", "objective": "${objective}"},
  {"id": 2, "text": "sentence here", "level": "${level}", "objective": "${objective}"}
]

Return ONLY the JSON array, no other text.`;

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
                max_tokens: 2000,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Azure OpenAI API error: ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();
        const responseText = data.choices[0].message.content;

        // Parse the JSON response
        let sentences: GeneratedSentence[] = [];
        try {
            sentences = JSON.parse(responseText);
        } catch (parseError) {
            console.error('Failed to parse OpenAI response:', responseText);
            // Try to extract JSON from the response if it contains extra text
            const jsonMatch = responseText.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                sentences = JSON.parse(jsonMatch[0]);
            } else {
                throw new Error('Invalid JSON response from OpenAI');
            }
        }

        // Validate sentences structure
        if (!Array.isArray(sentences) || sentences.length === 0) {
            throw new Error('No valid sentences generated');
        }

        return NextResponse.json(
            {
                sentences,
                success: true,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Error in generate-sentences route:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        return NextResponse.json(
            {
                success: false,
                error: errorMessage,
            },
            { status: 500 }
        );
    }
}

