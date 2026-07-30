#!/usr/bin/env node
import { Command } from 'commander';
import { JobScorer } from './index';

const program = new Command();

program
  .name('job-scorer')
  .description('CLI to parse freelance RSS feeds and score jobs to filter spam')
  .version('1.0.0')
  .requiredOption('-u, --url <url>', 'The RSS feed URL to parse')
  .option('-t, --threshold <number>', 'Minimum score threshold to display', '0')
  .action(async (options) => {
    try {
      const threshold = parseInt(options.threshold, 10);
      if (isNaN(threshold)) {
        console.error('Error: Threshold must be a number.');
        process.exit(1);
      }

      console.error(`Fetching jobs from ${options.url} (Threshold: ${threshold})...\n`);
      
      const scorer = new JobScorer();
      const jobs = await scorer.fetchAndScoreJobs(options.url, threshold);

      if (jobs.length === 0) {
        console.log('No jobs found meeting the criteria.');
        return;
      }

      console.log(`Found ${jobs.length} viable jobs:\n`);
      
      jobs.forEach(job => {
        console.log(`[Score: ${job.score}] ${job.title}`);
        console.log(`Link: ${job.link}`);
        console.log(`Date: ${job.pubDate}`);
        if (job.flags.length > 0) {
          console.log(`Flags: ${job.flags.join(', ')}`);
        }
        console.log(`Preview: ${job.description}\n`);
      });

    } catch (error: any) {
      console.error(`An error occurred: ${error.message}`);
      process.exit(1);
    }
  });

program.parse();
