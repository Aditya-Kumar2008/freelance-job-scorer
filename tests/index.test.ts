import { describe, it, expect, vi, beforeEach } from 'vitest';
import { JobScorer } from '../src/index';
import Parser from 'rss-parser';

// Mock rss-parser
vi.mock('rss-parser');

describe('JobScorer', () => {
  let scorer: JobScorer;

  beforeEach(() => {
    vi.clearAllMocks();
    scorer = new JobScorer();
  });

  describe('scoreText', () => {
    it('scores neutral text as 0', () => {
      const { score, flags } = scorer.scoreText('Looking for a React developer to build a standard dashboard.');
      expect(score).toBe(0);
      expect(flags.length).toBe(0);
    });

    it('applies penalties for red flags', () => {
      const { score, flags } = scorer.scoreText('URGENT! Need someone to build the next Facebook. Unpaid trial first.');
      expect(score).toBe(-80); // urgent (-10) + next facebook (-20) + unpaid (-50)
      expect(flags.length).toBe(3);
      expect(flags.some(f => f.includes('RED: urgent'))).toBe(true);
    });

    it('applies bonuses for green flags', () => {
      const { score, flags } = scorer.scoreText('We are looking for a long term relationship with clear requirements.');
      expect(score).toBe(35); // long term (20) + clear requirements (15)
      expect(flags.length).toBe(2);
    });

    it('handles mixed flags', () => {
      const { score } = scorer.scoreText('Long term project but low budget.');
      expect(score).toBe(-10); // long term (20) - low budget (30)
    });
  });

  describe('fetchAndScoreJobs', () => {
    it('fetches RSS, scores jobs, and filters by threshold', async () => {
      // Setup mock return value for parseURL
      const mockParseURL = vi.fn().mockResolvedValue({
        items: [
          {
            title: 'Great Job',
            link: 'http://example.com/1',
            contentSnippet: 'Looking for a long term dev.',
            pubDate: '2023-01-01'
          },
          {
            title: 'Terrible Job',
            link: 'http://example.com/2',
            contentSnippet: 'Unpaid trial to build the next facebook.',
            pubDate: '2023-01-02'
          },
          {
            title: 'Okay Job',
            link: 'http://example.com/3',
            contentSnippet: 'Standard work.',
            pubDate: '2023-01-03'
          }
        ]
      });

      // Override the parser instance's parseURL method
      (scorer as any).parser.parseURL = mockParseURL;

      // Filter jobs >= 0
      const jobs = await scorer.fetchAndScoreJobs('http://fake-feed.xml', 0);
      
      expect(mockParseURL).toHaveBeenCalledWith('http://fake-feed.xml');
      
      // Should filter out the 'Terrible Job' (-70 score)
      expect(jobs.length).toBe(2);
      
      // Should be sorted descending by score
      expect(jobs[0].title).toBe('Great Job');
      expect(jobs[0].score).toBe(20);
      
      expect(jobs[1].title).toBe('Okay Job');
      expect(jobs[1].score).toBe(0);
    });

    it('handles missing fields in RSS feed gracefully', async () => {
      const mockParseURL = vi.fn().mockResolvedValue({
        items: [
          {
            // Missing everything
          }
        ]
      });
      (scorer as any).parser.parseURL = mockParseURL;
      const jobs = await scorer.fetchAndScoreJobs('http://fake-feed.xml', 0);
      
      expect(jobs.length).toBe(1);
      expect(jobs[0].title).toBe('Unknown Title');
      expect(jobs[0].link).toBe('');
      expect(jobs[0].description).toBe('...');
      expect(jobs[0].score).toBe(0);
    });
  });
});
