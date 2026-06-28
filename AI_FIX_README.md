# AI Bot Fix

The AI chat previously called a missing Supabase Edge Function:

`/functions/v1/groq-chat`

That has been replaced with a safe server-side Groq API route:

`/api/groq-chat`

## Local run steps

1. Open `.env`
2. Replace this line with your actual Groq key:

```env
GROQ_API_KEY=PASTE_YOUR_GROQ_API_KEY_HERE
```

Do not add `VITE_` before `GROQ_API_KEY`, because that would expose your key in the browser.

3. Open Terminal 1:

```bash
npm install
npm run api
```

4. Open Terminal 2:

```bash
npm run dev
```

5. Open the Vite localhost URL and test SanjeevOne AI chat.

## Vercel deploy

Add this Environment Variable in Vercel:

```env
GROQ_API_KEY=your_real_groq_key
```

Optional:

```env
GROQ_MODEL=llama-3.3-70b-versatile
```
