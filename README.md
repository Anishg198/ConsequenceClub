# ConsequenceClub

Accountability through consequence. Set a goal, stake real money, and commit. Succeed and get it back. Fail and it goes to a charity you'd rather not donate to.

The pain of potential loss is a stronger motivator than any reminder notification.

## How it works

1. Create a goal and set a stake amount
2. Pick a charity your money goes to if you fail
3. Pay your stake — it's held in escrow
4. Check in daily or weekly as proof
5. Complete the goal → full refund. Miss too many check-ins → donation goes out

## Features

**Goals**

Set a personal goal with a title, category, duration (7–90 days), and check-in frequency. Choose how check-ins are verified — self-report, photo proof, or peer verification. Your streak and check-in count are tracked throughout. Goals move through statuses: pending payment → active → completed or failed.

**Pods**

Group accountability. A pod is a shared commitment where multiple people stake money on the same goal. Each member stakes independently. The pod creator sets the minimum stake, duration, and goal description. Anyone can browse public pods and join. Members can see each other's streaks and progress, which adds social pressure on top of financial pressure.

**Payments**

Razorpay handles all transactions. Your stake is held as a pending order until payment is verified. Once confirmed, your goal goes active and your start/end dates are locked in. Refund and donation flows are handled automatically on goal completion or failure.

**Authentication**

Email and password signup via BetterAuth. Sessions are cookie-based and persist across all routes. Protected pages redirect to login if you're not authenticated.

**Onboarding**

After signup, a short flow asks for your focus area (fitness, finance, learning, etc.) and notification preferences. This is saved to your profile and used to surface relevant suggestions.

**Dashboard**

Overview of all your active goals, current streaks, and upcoming check-ins. Quick access to check in, create a new goal, or browse pods.

**Wallet**

Full transaction history — stakes, refunds, and donations — so you can track where your money went.

## Who this is for

- Anyone trying to build a habit or hit a goal where previous attempts failed without real stakes
- Groups of friends who want to hold each other accountable (use pods)
- People who respond better to loss aversion than positive reinforcement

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
git clone https://github.com/Anishg198/ConsequenceClub.git
cd ConsequenceClub
npm install
```

**2. Create the database**

```bash
mysql -u root -e "CREATE DATABASE consequenceclub;"
mysql -u root -e "CREATE USER 'ccclub'@'localhost' IDENTIFIED BY 'ccclub123'; GRANT ALL PRIVILEGES ON consequenceclub.* TO 'ccclub'@'localhost'; FLUSH PRIVILEGES;"
```

**3. Create the config directory and database config file**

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

The `.alloc/` directory contains your database credentials and is already in `.gitignore`. Never commit it.

Pass Razorpay keys and `BETTER_AUTH_SECRET` as environment variables at startup as shown above, or store them in a `.env` file (also in `.gitignore`). Never hardcode them in source files.

If you accidentally commit a secret, rotate it immediately from the Razorpay dashboard and treat the exposed key as compromised.

## Seeding sample data

To populate the database with sample users, goals, and pods:

```bash
node seed.mjs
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
