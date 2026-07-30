import Parser from 'rss-parser';

export interface Job {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  score: number;
  flags: string[];
}

const RED_FLAGS = [
  { phrase: "unpaid", penalty: -50 },
  { phrase: "equity only", penalty: -50 },
  { phrase: "next facebook", penalty: -20 },
  { phrase: "urgent", penalty: -10 },
  { phrase: "low budget", penalty: -30 },
  { phrase: "expert", penalty: -5 }, // Sometimes used by bad clients wanting cheap work
];

const GREEN_FLAGS = [
  { phrase: "long term", bonus: 20 },
  { phrase: "clear requirements", bonus: 15 },
  { phrase: "ongoing", bonus: 10 },
  { phrase: "budget: $", bonus: 25 }, // Sign of a clear budget (crude check)
];

export class JobScorer {
  private parser: Parser;

  constructor() {
    this.parser = new Parser();
  }

  public scoreText(text: string): { score: number, flags: string[] } {
    let score = 0;
    const flags: string[] = [];
    const lowerText = text.toLowerCase();

    for (const rf of RED_FLAGS) {
      if (lowerText.includes(rf.phrase)) {
        score += rf.penalty;
        flags.push(`RED: ${rf.phrase} (${rf.penalty})`);
      }
    }

    for (const gf of GREEN_FLAGS) {
      if (lowerText.includes(gf.phrase)) {
        score += gf.bonus;
        flags.push(`GREEN: ${gf.phrase} (+${gf.bonus})`);
      }
    }

    return { score, flags };
  }

  public async fetchAndScoreJobs(feedUrl: string, threshold: number = 0): Promise<Job[]> {
    const feed = await this.parser.parseURL(feedUrl);
    const scoredJobs: Job[] = [];

    for (const item of feed.items) {
      const fullText = `${item.title || ''} ${item.content || item.contentSnippet || ''}`;
      const { score, flags } = this.scoreText(fullText);

      if (score >= threshold) {
        scoredJobs.push({
          title: item.title || 'Unknown Title',
          link: item.link || '',
          description: (item.contentSnippet || '').substring(0, 150) + '...',
          pubDate: item.pubDate || new Date().toISOString(),
          score,
          flags
        });
      }
    }

    // Sort descending by score
    return scoredJobs.sort((a, b) => b.score - a.score);
  }
}
