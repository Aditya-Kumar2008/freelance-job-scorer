# Project: freelance-job-scorer

## Problem
Freelance platforms like Upwork generate RSS feeds of new job postings, but the feed is incredibly noisy. It is filled with spam, unreasonably low budgets, unrealistic expectations ("build the next Facebook"), or "unpaid trial" requests. Freelancers waste hours refreshing feeds and parsing terrible listings.

## Target User
Freelance developers and agencies looking to automate their lead generation and only see high-intent, reasonable clients.

## Data Sources
- Public Upwork RSS feeds (or any standard freelance job RSS feed).

## Architecture
- **Framework**: TypeScript / Node.js
- **Parsing**: `rss-parser` to ingest the XML feeds into JSON.
- **Scoring Engine**: A custom logic module that applies penalty scores for "red flag" phrases and bonus scores for "green flag" phrases in the job title and description.
- **Output**: Terminal CLI that lists jobs above a specific score threshold.

## MVP Scope (48h hard deadline)
- CLI accepts an RSS feed URL via arguments.
- Fetches and parses the RSS feed.
- Evaluates each job posting's text against a dictionary of red flags and green flags.
- Prints out the top jobs sorted by score.

## Stretch Goals (72h only if MVP done early)
- Post high-scoring jobs to a Discord or Slack Webhook.
- Allow users to pass a custom JSON dictionary of their own scoring rules.

## Success Criteria
- Accurately parses standard RSS and applies scores.
- Filters out jobs containing immediate red flags.
- Test coverage > 60% for the scoring engine.
- 0 errors in CI pipeline.

## Stack
TypeScript + Node.js
