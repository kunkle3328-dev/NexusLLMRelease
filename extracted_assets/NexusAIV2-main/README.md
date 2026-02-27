# Nexus AI vNext - Mobile-First Hybrid AI Assistant

## Features

✅ **True Offline Mode** - Run AI completely offline with WebLLM (no cloud calls)
✅ **Smart Context Engine** - Token budgeting, relevance ranking, automatic summarization
✅ **Knowledge Base** - Upload documents, semantic search, grounded answers
✅ **Voice Mode** - TTS with natural pacing, VAD, push-to-talk
✅ **Hybrid Intelligence** - Cloud + offline fallback
✅ **Mobile-First** - Optimized for Android Chrome
✅ **Tools System** - Calculator, URL fetch, document search

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open in browser
# Desktop: http://localhost:5173
# Mobile: http://[YOUR-LOCAL-IP]:5173
```

## First-Time Setup

1. **Get API Key** (optional for cloud mode)
   - Visit https://aistudio.google.com/apikey
   - Create a new API key
   - Add it in Settings → General

2. **Download Offline Model** (for offline mode)
   - Open Settings → System
   - Select a tier: Light (350MB) / Balanced (650MB) / Quality (1.4GB)
   - Click "Download"
   - Wait for completion (may take 2-10 minutes depending on connection)

3. **Choose Mode**
   - **Cloud Mode**: Fast, powerful, requires API key and internet
   - **Offline Mode**: Private, no internet needed, runs locally
   - **Hybrid**: Use cloud with offline fallback

## Testing on Android

1. Get your computer's local IP:
   ```bash
   # Mac/Linux
   ifconfig | grep "inet "

   # Windows
   ipconfig
   ```

2. Start dev server:
   ```bash
   npm run dev
   ```

3. On Android Chrome, navigate to:
   ```
   http://[YOUR-IP]:5173
   ```

4. Test offline mode:
   - Download a model in Settings
   - Enable Airplane Mode
   - Send messages (should work without internet)

## Architecture

```
src/
├── services/
│   ├── inference/       # Unified inference system (Cloud + Browser)
│   ├── context/         # Smart context management
│   ├── knowledge/       # Document storage & retrieval
│   ├── voice/          # TTS and VAD
│   └── tools/          # Function calling
├── components/          # React UI components
├── hooks/              # Custom React hooks
└── utils/              # Helper functions
```

## Requirements

- **Browser**: Chrome 113+ or Edge 113+ (WebGPU required for offline)
- **RAM**: 2GB minimum (4GB recommended for balanced tier)
- **Storage**: 350MB-1.4GB for offline models
- **Network**: Required for initial model download

## Known Limitations

### iOS Safari
- WebGPU not available → Cloud mode only
- Voice mode may have reduced functionality

### Low-end Devices
- Quality tier may cause OOM errors
- Light tier recommended for <4GB RAM devices

## Troubleshooting

**"Offline Model Required" error**
- Download model in Settings → System before enabling Offline Mode

**"WebGPU not available" warning**
- Update to Chrome 113+ or Edge 113+
- Try enabling `chrome://flags/#enable-unsafe-webgpu`

**Download stuck/failed**
- Check internet connection
- Try a smaller model tier
- Clear browser cache and retry

**Out of memory errors**
- Switch to Light tier
- Close other browser tabs
- Restart browser

## Development

```bash
# Install dependencies
npm install

# Run dev server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type check
npx tsc --noEmit
```

## Technologies

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **@mlc-ai/web-llm** - Browser-based LLM inference
- **Google Generative AI** - Cloud inference (Gemini)
- **IndexedDB** - Local document storage
- **Web Audio API** - Voice processing

## License

MIT

## Credits

Built with ❤️ for Corey in Lansing, Michigan
