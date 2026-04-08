# ConsequenceClub

Accountability through consequence. Set a goal, stake real money, and commit. Succeed and get it back. Fail and it goes to a charity you'd rather not donate to.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Backend**: Node.js + Express (via Vite middleware), BetterAuth
- **Database**: MySQL with Drizzle ORM
- **Payments**: Razorpay

## Prerequisites

- Node.js 22+
- MySQL running locally

## Setup

**1. Clone and install dependencies**

```bash
git clone <your-repo-url>
cd ConsequenceClub
npm install
```

**2. Create the database**

```bash
mysql -u root -e "CREATE DATABASE consequenceclub;"
mysql -u root -e "CREATE USER 'ccclub'@'localhost' IDENTIFIED BY 'ccclub123'; GRANT ALL PRIVILEGES ON consequenceclub.* TO 'ccclub'@'localhost'; FLUSH PRIVILEGES;"
```

**3. Create the config directory and database config file**

The app reads database credentials from a JSON config file. Create the directory and file:

```bash
mkdir -p .alloc
```

Create `.alloc/config.json`:

```json
{
  "DATABASE": {
    "VALUE": {
      "HOST": "127.0.0.1",
      "PORT": 3306,
      "USERNAME": "ccclub",
      "PASSWORD": "ccclub123",
      "NAME": "consequenceclub"
    }
  }
}
```

**4. Push the database schema**

```bash
NOMAD_ALLOC_DIR=./.alloc npx drizzle-kit push
```

**5. Get your Razorpay API keys**

Go to [dashboard.razorpay.com](https://dashboard.razorpay.com) and navigate to Settings > API Keys. Generate a key pair. Use Test Mode keys during development.

**6. Start the dev server**

```bash
NOMAD_ALLOC_DIR=./.alloc \
BETTER_AUTH_SECRET=your-32-char-secret-here \
RAZORPAY_KEY_ID=rzp_test_your_key_id \
RAZORPAY_KEY_SECRET=your_key_secret \
PORT=5174 \
npm run dev
```

To generate a secure `BETTER_AUTH_SECRET`:
```bash
openssl rand -base64 32
```

The app will be available at `http://localhost:5174`.

## Keeping secrets out of Git

The `.alloc/` directory contains your database credentials. Add it to `.gitignore` so it is never committed:

```
.alloc/
```

**Never hardcode Razorpay keys or any secrets directly in code or shell history.** Pass them as environment variables at startup as shown above, or use a `.env` file (also in `.gitignore`).

If you accidentally commit a secret, rotate it immediately from the Razorpay dashboard and revoke the exposed key.

## Seeding sample data

To populate the database with sample users, goals, and pods:

```bash
node seed.mjs
```

## Project structure

```
src/
  pages/          # Route-level page components
  components/     # Reusable UI components
  layouts/        # Page layout wrappers
  lib/            # Auth client and utilities
  server/
    api/          # API route handlers
    db/           # Drizzle schema and client
    lib/          # Server-side helpers
```

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run test` | Run tests |
| `npm run lint` | Run ESLint |
| `npm run type-check` | TypeScript check |

---

Built with [GoDaddy Airo AI Builder](https://www.godaddy.com/airo).
