import { Command } from 'commander';
import { loadConfig, Config } from './config.js';
import { startCrawling, extractUrls } from './index.js';
import { createLogger, getLogger } from './logger.js';

const program = new Command();

program
  .name('webcrawler')
  .description('A web crawler for LLM input generation.')
  .version('0.0.1');

// Main command options
program
  .option('-c, --config <path>', 'Path to the configuration file (e.g., config.yaml)', 'config.yaml')
  .option('-m, --method <type>', 'Override crawling method (curl | headless)')
  .option('-u, --urls <path>', 'Path to a file containing a list of URLs to crawl')
  .option('-s, --site <name>', 'Process only a specific site defined in the config')
  .option('-d, --dry-run', 'Perform a dry run without actually crawling or saving content')
  .option('-v, --verbose', 'Enable verbose logging');

// Subcommand: extract-urls
program
  .command('extract-urls')
  .description('Extract URLs from an HTML file.')
  .requiredOption('-i, --input <file>', 'Input HTML file to extract URLs from')
  .requiredOption('-o, --output <file>', 'Output file to save the extracted URLs')
  .requiredOption('-b, --base-url <url>', 'Base URL to filter and resolve extracted URLs')
  .action((options) => {
    // Logger is not configured here, so we use console
    extractUrls(options).catch(err => {
        console.error("Extraction failed", err);
        process.exit(1);
    });
  });

program.action(async (options) => {
  let config: Config;
  try {
    config = await loadConfig(options.config);
    // Initialize logger as soon as config is loaded
    createLogger(config.output.log_file, options.verbose);
  } catch (error) {
    // Logger might not be initialized, so use console.error
    console.error('Failed to initialize.', error);
    process.exit(1);
  }

  const logger = getLogger();
  logger.info('Configuration loaded and logger initialized.');

  // Pass both config and CLI options to the main crawling function
  try {
    await startCrawling({ ...options, config });
    logger.info('Crawling process completed successfully.');
  } catch (err) {
    logger.error('An unexpected error occurred during the crawling process.', { error: err });
    process.exit(1);
  }
});

export async function runCli() {
  await program.parseAsync(process.argv);
}
