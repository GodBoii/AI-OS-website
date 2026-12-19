# Aetheria AI

![Aetheria paper homepage](public/paper-home.png)

The Next.js app uses one paper frontend. The four sections on each sheet link to their own pages. Select the center star to change sheets, or use the left and right arrow keys.

- Edit section names, descriptions and destinations in `lib/paper.js`.
- Edit pen illustrations in `lib/paperInk.js`.
- The homepage lives in `pages/index.tsx`. Interior pages use `components/Layout.tsx` and share `components/PaperHeader.tsx`.
- The styles in `styles/` use system fonts and plain CSS.

## 🚦 Getting Started

### Prerequisites

Ensure you have the following installed:
- **Node.js**: `v18.17.0` or higher (Node 20 recommended)
- **npm**: `v9.0.0` or higher
- **Git**

### 1. Clone the Repository

```bash
git clone https://github.com/GodBoii/AI-OS-website.git
cd AI-OS-website
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local  # or create manually
```

Populate the required keys:

```ini
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Convex Database Configuration
CONVEX_URL=https://your-deployment.convex.cloud
CONVEX_ADMIN_KEY=your-convex-admin-key
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Available Scripts

| Command | Action |
|---|---|
| `npm run dev` | Starts the Next.js local development server (with HMR) |
| `npm run build` | Compiles and optimizes production assets, prerendering static pages |
| `npm run start` | Boots the compiled production server |
| `npm run lint` | Runs ESLint checks across the codebase |

### Isolated Production Review Build

To test a production build on an isolated port without interfering with `.next` dev caches:

```powershell
# Windows PowerShell
$env:AETHERIA_REVIEW = '1'
npm.cmd run build
node node_modules/next/dist/bin/next start -p 3012
```

This builds into `.next-review` and serves at [http://localhost:3012](http://localhost:3012).

---

## 🗄️ Database & Backend Services

### Supabase Setup
- **User Profiles**: Stored in `public.profiles`, linked to `auth.users(id)`.
- **Database Trigger**: Runs `public.create_profile_for_user()` upon user signup to automatically initialize profile records.
- **Reference Schema**: See [database-schema.sql](database-schema.sql) and [supabase.md](supabase.md).

### Convex Real-Time Analytics
- **`usage_events`**: Stores atomic token usage logs containing `user_id`, `input_tokens`, `output_tokens`, `total_tokens`, and timestamps.
- **`usage_daily`**: Aggregates token usage per calendar day for lightning-fast chart rendering.
- For in-depth architecture details, consult [CONVEX_USAGE_ANALYSIS.md](CONVEX_USAGE_ANALYSIS.md).

---

## 🚢 Deployment

The website is optimized for deployment on **Vercel**:

1. Import the repository in [Vercel Dashboard](https://vercel.com/dashboard).
2. Add all environment variables from your `.env.local` to **Settings → Environment Variables** (for Production, Preview, and Development).
3. Ensure Supabase Auth redirect URLs include:
   - `https://your-domain.com/`
   - `https://your-domain.com/auth/callback`
4. Deploy! Vercel will automatically build and distribute the app across its global Edge Network.
5. Post-deployment verification:
   - Check API health: `https://your-domain.com/api/convex-test` (should respond `{ "ok": true }`)
   - Check authenticated analytics: `https://your-domain.com/dashboard`

---

## 🤝 Contributing

Contributions, feedback, and issue reports are welcome!

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License & Contact

- **Inquiries & Support**: [aetheria.ai28@gmail.com](mailto:aetheria.ai28@gmail.com)
- **Website**: [aetheriaai.online](https://aetheriaai.online)
- **Repository**: [GodBoii/AI-OS-website](https://github.com/GodBoii/AI-OS-website)
