<div align="center">

# 🧙 CommitSage

### Craft your GitHub contribution graph with precision.

**A tool by [Zaheer JK Labs](https://github.com/zaheerjklabs) · Built by [@mdzaheerjk](https://github.com/mdzaheerjk)**

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

</div>

---

## What is CommitSage?

CommitSage is a web-based tool that lets you paint any pattern onto your GitHub contribution graph. Select specific dates on the heatmap calendar, choose how many commits per day (1–9), hit **Generate & Push** — and it backdates real git commits into any existing repository on your account.

It works because `git` stores commit timestamps as regular metadata. CommitSage sets `GIT_AUTHOR_DATE` and `GIT_COMMITTER_DATE` to whatever date you choose, so GitHub sees them as genuine historical commits.

---

## Features

- **Visual heatmap calendar** — click or drag across dates to select them, just like GitHub's contribution graph
- **Per-day commit count** — click a date repeatedly to set 1–9 commits; click once more to clear it
- **Year selector** — go back to any year from 1999 to the present
- **Live stats** — see total commits and active days before you push
- **One-click push** — clones your repo, commits, pushes, and cleans up automatically
- **Secure** — your access token is used only for the single request and never stored anywhere

---

## Prerequisites

Make sure you have these installed:

| Tool | Minimum version |
|------|----------------|
| [Node.js](https://nodejs.org) | 18+ |
| [Git](https://git-scm.com) | any recent version |
| npm / pnpm / yarn | any |

---

## Quick Start

**1. Clone the repository**

```bash
git clone https://github.com/zaheerjklabs/commitsage.git
cd commitsage
```

**2. Install dependencies**

```bash
npm install
# or
pnpm install
```

**3. Start the development server**

```bash
npm run dev
# or
pnpm dev
```

**4. Open in your browser**

```
http://localhost:3000
```

---

## How to Use

### Step 1 — Create a target repository on GitHub

CommitSage pushes commits into an **existing** repository on your account. Create a new empty repo on GitHub first (e.g. `my-activity`). It just needs to exist — it can be totally empty.

> **Tip:** Use a dedicated repo for this. Don't point it at a real project.

---

### Step 2 — Generate a GitHub Personal Access Token

CommitSage needs a fine-grained token with **Contents: Read & Write** permission on the target repo.

1. Go to **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens**
2. Click **Generate new token**
3. Set a name (e.g. `CommitSage`) and expiration
4. Under **Repository access**, select **Only select repositories** → pick your target repo
5. Under **Permissions → Repository permissions**, set **Contents** to **Read and write**
6. Click **Generate token** and copy it immediately — you won't see it again

Direct link: [github.com/settings/tokens?type=beta](https://github.com/settings/tokens?type=beta)

---

### Step 3 — Paint your contribution calendar

On the main page:

- Use the **year selector** (top-right of the calendar) to pick the year you want to edit
- **Click** any cell to add 1 commit to that date
- **Click again** on the same cell to increase the count (up to 9)
- **Click at 9** to clear the cell back to 0
- **Click and drag** across multiple cells to paint them all at once
- Future dates are dimmed and can't be selected
- The header shows your **total commits** and **active days** in real time

---

### Step 4 — Fill in the configuration

| Field | What to enter |
|-------|--------------|
| **GitHub Username** | Your GitHub username (e.g. `mdzaheerjk`) |
| **Access Token** | The fine-grained token you just created |
| **Repository Name** | Just the repo name, not the full URL (e.g. `my-activity`) |

---

### Step 5 — Generate & Push

Click **Generate & Push Commits**. The tool will:

1. Clone your repository into a temporary folder on the server
2. Configure git with your username and email
3. For each selected date, write the specified number of backdated commits
4. Push everything to your repository's default branch
5. Delete the temporary clone

A success toast will appear with a link to your GitHub profile. The contribution graph may take a few minutes to update on GitHub.

---

## How It Works (Technical)

```
Browser  →  POST /api/commit  →  Server clones repo
                                  ↓
                             Sets GIT_AUTHOR_DATE
                             Sets GIT_COMMITTER_DATE
                                  ↓
                             Commits README22.md with unique content
                                  ↓
                             git push origin HEAD
                                  ↓
                             Cleans up temp clone
```

Git stores timestamps as plain metadata on every commit object. By overriding `GIT_AUTHOR_DATE` and `GIT_COMMITTER_DATE` environment variables before running `git commit`, the commits appear to have been made on whatever date you chose. GitHub reads these timestamps when rendering the contribution graph.

---

## Running in Production

Build for production:

```bash
npm run build
npm run start
```

Or deploy to [Vercel](https://vercel.com) with one click — it works out of the box since this is a standard Next.js app.

> **Note:** The server needs `git` installed in the deployment environment. Vercel's default Node.js runtime includes git. For other platforms, make sure git is available in `$PATH`.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `Authentication failed` | Your token may have expired or lacks Contents write permission |
| `Repository not found` | Double-check the repo name — it must already exist on GitHub |
| `Push rejected` | The repo may have branch protection rules. Use an unprotected repo |
| Contribution graph didn't update | Wait 5–10 minutes; GitHub caches the graph. Also check the repo is set as public |
| Server error on Windows | Make sure `git` is in your `PATH` environment variable |

---

## Project Structure

```
commitsage/
├── app/
│   ├── api/commit/route.ts     # Core API — clones, commits, pushes
│   ├── commiter/
│   │   ├── page.tsx            # Main UI — calendar + config form
│   │   └── _sections/
│   │       └── footer.tsx      # Footer with JK Labs branding
│   ├── globals.css             # Brand tokens & base styles
│   └── layout.tsx              # Fonts, metadata
├── components/ui/              # shadcn/ui components
├── hooks/use-toast.ts
├── lib/utils.ts
└── tailwind.config.ts
```

---

## Tech Stack

- **[Next.js 15](https://nextjs.org)** — App Router, API Routes
- **[TypeScript](https://typescriptlang.org)** — end to end
- **[Tailwind CSS](https://tailwindcss.com)** — utility-first styling
- **[shadcn/ui](https://ui.shadcn.com)** — Radix UI component primitives
- **[Lucide React](https://lucide.dev)** — icons
- **Node.js `child_process`** — git operations on the server

---

## Contributing

Pull requests are welcome. For major changes, open an issue first.

```bash
git clone https://github.com/zaheerjklabs/commitsage.git
cd commitsage
npm install
npm run dev
```

---

## License

[MIT](LICENSE) — free to use, modify, and distribute.

---

<div align="center">

**Built with ♥ by [Zaheer JK Labs](https://github.com/zaheerjklabs)**

[@mdzaheerjk](https://github.com/mdzaheerjk) · [zaheerjklabs](https://github.com/zaheerjklabs)

</div>
