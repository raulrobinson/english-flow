import { NextResponse } from 'next/server';

export async function GET() {
    const key = process.env.AZURE_SPEECH_KEY;
    const region = process.env.AZURE_SPEECH_REGION;

    if (!key || !region) {
        return NextResponse.json({ error: 'Faltan credenciales Azure' }, { status: 500 });
    }

    try {
        const tokenResponse = await fetch(
            `https://${region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`,
            {
                method: 'POST',
                headers: {
                    'Ocp-Apim-Subscription-Key': key,
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            }
        );

        const token = await tokenResponse.text();
        return NextResponse.json({ token, region });
    } catch (error) {
        return NextResponse.json({ error: 'Error al generar token' }, { status: 500 });
    }
}