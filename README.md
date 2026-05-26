# CardScan

Scan business cards with AI and export contacts directly to Google Sheets or CSV. Upload a photo or use your webcam — Nvidia NIM extracts the contact details, you review and confirm, then push to your sheet in one click.

![CardScan](public/preview.png)

## Features

- **Upload or webcam** — drag-and-drop a photo or capture live with your camera
- **AI extraction** — Nvidia NIM vision model pulls Company, Name, Phone, Email, Website, and Address
- **Editable fields** — review and correct before saving; missing fields highlighted automatically
- **Google Sheets** — paste your sheet URL and push all scanned cards in one click
- **CSV export** — download all cards as a `.csv` file at any time
- **Session-based** — no database; cards live in memory until you export

---

## Stack

- [Next.js 14](https://nextjs.org) (App Router)
- [Tailwind CSS](https://tailwindcss.com)
- [NextAuth.js](https://next-auth.js.org) — Google OAuth
- [Nvidia NIM](https://build.nvidia.com) — vision model for card extraction
- [Google Sheets API v4](https://developers.google.com/sheets/api)
- [Vercel](https://vercel.com) — deployment

---

## Local Development

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/cardscan.git
cd cardscan
npm install
```

### 2. Get your Nvidia NIM API key

1. Go to [build.nvidia.com](https://build.nvidia.com) and sign up (free)
2. Click **Get API Key** on any model page
3. Copy your key

### 3. Set up Google OAuth + Sheets API

1. Go to [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services → Credentials**
2. Click **Create Credentials → OAuth 2.0 Client ID** → choose **Web application**
3. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
4. Copy the **Client ID** and **Client Secret**
5. Go to **APIs & Services → Library** → search **Google Sheets API** → Enable it

### 4. Create `.env.local`

```bash
cp .env.local.example .env.local
```

Then fill in the values:

```env
NIM_API_KEY=nvapi-xxxxxxxxxxxxxxxxxxxx
GOOGLE_CLIENT_ID=xxxxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxx
NEXTAUTH_SECRET=           # run: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000
```

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploy to Vercel

### 1. Push to GitHub

```bash
gh repo create cardscan --public --source=. --remote=origin --push
```

### 2. Import to Vercel

Go to [vercel.com/new](https://vercel.com/new) → **Import Git Repository** → select `cardscan` → click **Deploy**.

### 3. Add environment variables

In your Vercel project go to **Settings → Environment Variables** and add:

| Name | Value |
|---|---|
| `NIM_API_KEY` | Your Nvidia NIM API key |
| `GOOGLE_CLIENT_ID` | Your Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Your Google OAuth client secret |
| `NEXTAUTH_SECRET` | Run `openssl rand -base64 32` to generate |
| `NEXTAUTH_URL` | Your Vercel deployment URL, e.g. `https://cardscan.vercel.app` |

Or use the Vercel CLI:

```bash
npm i -g vercel
vercel env add NIM_API_KEY
vercel env add GOOGLE_CLIENT_ID
vercel env add GOOGLE_CLIENT_SECRET
vercel env add NEXTAUTH_SECRET
vercel env add NEXTAUTH_URL
vercel --prod
```

### 4. Add production redirect URI to Google Cloud

In [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services → Credentials** → open your OAuth client → add:

```
https://your-deployment.vercel.app/api/auth/callback/google
```

Replace `your-deployment.vercel.app` with your actual Vercel URL.

### 5. Redeploy

Trigger a new deployment after setting the env vars:

```bash
vercel --prod
```

---

## How to Use

1. **Sign in** with your Google account
2. **Scan a card** — drag-and-drop an image or click **Use Camera**
3. **Review the extracted fields** — edit anything the AI got wrong
4. **Add to List** — repeat for as many cards as you like
5. **Export** — either:
   - Paste your Google Sheet URL and click **Add to Sheet**
   - Click **Export CSV** to download a `.csv` file

---

## Running Tests

```bash
npm test
```

---

## License

MIT
