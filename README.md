# freelance-job-scorer

## Problem
Freelance platforms like Upwork generate RSS feeds of new job postings, but the feed is incredibly noisy. It is filled with spam, unreasonably low budgets, unrealistic expectations ("build the next Facebook"), or "unpaid trial" requests. Freelancers waste hours refreshing feeds and parsing terrible listings.

## Solution
A TypeScript CLI tool that pulls in freelance RSS feeds and runs them through a basic NLP scoring engine. It penalizes job postings containing common red flags and rewards ones with green flags, outputting only the highest-quality leads to your terminal.

## Target User
Freelance developers and agencies looking to automate their lead generation and only see high-intent, reasonable clients.

## Setup Instructions

### Prerequisites
- Node.js 20+

### Installation
```bash
git clone https://github.com/Aditya-Kumar2008/freelance-job-scorer.git
cd freelance-job-scorer
npm install
npm run build
```

### Usage
Run the CLI tool, passing your custom Upwork (or similar) RSS feed URL:
```bash
# Display jobs with a score of 0 or higher (neutral to good)
npm start -- -u "https://upwork.com/ab/feed/jobs/rss?..." -t 0
```

**Example Output:**
```text
Fetching jobs from https://upwork.com/ab/feed/jobs/rss (Threshold: 0)...

Found 2 viable jobs:

[Score: 35] Senior React Developer for internal tooling
Link: https://upwork.com/jobs/...
Date: Tue, 30 Jul 2026 12:00:00 GMT
Flags: GREEN: long term (+20), GREEN: clear requirements (+15)
Preview: We are looking for a long term relationship to build out our dashboard with clear requirements...

[Score: 0] Need someone to fix a quick CSS bug
Link: https://upwork.com/jobs/...
Date: Tue, 30 Jul 2026 11:30:00 GMT
Preview: Fast job to fix a flexbox issue on our homepage...
```

## Architecture
- **Framework**: TypeScript Node.js CLI
- **Parsing**: `rss-parser` to rapidly ingest XML feeds.
- **Scoring Engine**: Evaluates job text against an internal dictionary of weighted phrases.
