# English Flow - Shadowing Practice App

A modern English learning application based on **shadowing** (simultaneous repetition) powered by **Azure Speech Services** and enhanced with **Azure OpenAI** for intelligent feedback.

## 🎯 Features

- **Shadowing Practice**: Listen to English phrases and repeat them while being evaluated
- **Real-time Assessment**: 
  - Accuracy Score
  - Fluency Score
  - Prosody Score
  - Completeness Score
  - Overall Pronunciation Score
- **🤖 AI-Powered Feedback**: Get personalized suggestions from Azure OpenAI (NEW)
- **Text-to-Speech**: Natural voice synthesis with professional voices
- **Speech Recognition**: AI-powered pronunciation analysis
- **Modern UI**: Responsive design with Tailwind CSS and shadcn components

## 🚀 Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` with your Azure Speech Services credentials:
   ```
   AZURE_SPEECH_KEY=your_key_here
   AZURE_SPEECH_REGION=your_region_here
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Open browser**
   Navigate to `http://localhost:3000`

## 📚 How to Use

1. **Listen**: Click "Listen (TTS)" to hear the correct pronunciation
2. **Record**: Click "Record & Evaluate" and repeat the phrase
3. **Get Feedback**: Receive detailed pronunciation scores
4. **Progress**: Use arrow buttons to navigate through lessons

## 🔧 Setup Azure Speech Services

1. Go to [Azure Portal](https://portal.azure.com)
2. Create a **Speech Services** resource
3. Get your API Key and Region from "Keys and Endpoint"
4. Add them to `.env.local`

## 📁 Project Structure

```
app/                    # Next.js app directory
├── api/               # API routes
├── page.tsx           # Main page
└── layout.tsx         # Root layout

components/           # React components
├── ShadowingExercise.tsx
└── ui/               # shadcn UI components

hooks/                # Custom React hooks
└── useAzureSpeech.ts

lib/                  # Utilities
```

## 🏗️ Build for Production

```bash
npm run build
npm start
```

## 📦 Tech Stack

- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library
- **Azure Speech SDK** - Speech processing

## 🔐 Security

- API keys are stored server-side only
- Tokens are generated securely via backend API
- No credentials exposed to client

## 🐛 Troubleshooting

**Missing Azure credentials?**
- Ensure `.env.local` has `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION`
- Restart the dev server

**Microphone not working?**
- Check browser microphone permissions
- Use HTTPS in production (browser requirement)

**Low pronunciation scores?**
- Speak clearly and at a normal pace
- Get closer to the microphone
- Try matching the original phrase's rhythm

## 📝 License

Private project.

For support, contact the project administrator.

---

**Welcome to English Flow! 🌊 Learn English through conscious repetition.**
