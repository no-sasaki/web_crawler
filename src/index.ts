import { runCli } from './cli.js';
import { Config } from './config.js';
import { fetchWithCurl, fetchWithHeadless } from './crawler.js';
import { extractContent, convertToMarkdown, getHtmlTitle } from './parser.js';
import { saveMarkdown, generateIndexFile } from './output.js';
import { getLogger } from './logger.js';
import fs from 'fs/promises';
import path from 'path';
import * as cheerio from 'cheerio';
import { URL } from 'url';

interface CliOptions {
  config: Config;
  site?: string;
  method?: 'curl' | 'headless';
  dryRun?: boolean;
}

interface ExtractUrlsOptions {
  input: string;
  output: string;
  baseUrl: string;
}

interface IndexedFile {
    title: string;
    path: string;
}

async function sleep(seconds: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, seconds * 1000));
}

async function loadUrlsFromFile(filePath: string): Promise<string[]> {
  const logger = getLogger();
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return content.split('\n').filter(line => line.trim() && !line.startsWith('#'));
  } catch (error) {
    logger.error('Error reading URL file', { filePath, error });
    return [];
  }
}

async function _internal_extractUrls(htmlContent: string, baseUrl: string): Promise<string[]> {
  const $ = cheerio.load(htmlContent);
  const baseHostname = new URL(baseUrl).hostname;
  const extractedPaths = new Set<string>();

  $('a[href]').each((_, element) => {
    const href = $(element).attr('href');
    if (!href) return;

    try {
      const absoluteUrl = new URL(href, baseUrl);
      if (absoluteUrl.hostname === baseHostname) {
        extractedPaths.add(absoluteUrl.pathname);
      }
    } catch (e) {
      // Ignore invalid URLs
    }
  });

  return Array.from(extractedPaths);
}

export async function startCrawling(options: CliOptions) {
  const logger = getLogger();
  const { config, site: siteName, method: methodOverride, dryRun } = options;
  const crawledUrls = new Set<string>();

  const sitesToCrawl = siteName
    ? config.sites.filter(s => s.name === siteName)
    : config.sites;

  if (siteName && sitesToCrawl.length === 0) {
    logger.warn('Site not found in configuration.', { siteName });
    return;
  }

  for (const site of sitesToCrawl) {
    logger.info(`Processing site: ${site.name}`);
    const siteIndex: IndexedFile[] = [];
    
    let urlPaths: string[] = [];
    if (site.urls_file) {
      urlPaths = await loadUrlsFromFile(site.urls_file);
    } else if (site.urls_from_html) {
      try {
        const htmlContent = await fs.readFile(site.urls_from_html, 'utf-8');
        urlPaths = await _internal_extractUrls(htmlContent, site.base_url);
        logger.info(`Extracted ${urlPaths.length} URLs from ${site.urls_from_html}`, { site: site.name, urls: urlPaths });
      } catch (error: any) {
        logger.error(`Could not extract URLs from HTML file.`, { file: site.urls_from_html, error: { message: error.message, stack: error.stack } });
        continue; // Skip this site
      }
    }

    for (const urlPath of urlPaths) {
      const fullUrl = new URL(urlPath, site.base_url).toString();

      if (crawledUrls.has(fullUrl)) {
        logger.info('Skipping duplicate URL', { url: fullUrl });
        continue;
      }

      if (dryRun) {
        logger.info('[DRY RUN] Would crawl', { url: fullUrl });
        continue;
      }

      try {
        logger.info('Crawling URL', { url: fullUrl });
        const crawlMethod = methodOverride || site.method;
        let htmlContent: string;

        if (crawlMethod === 'headless') {
          htmlContent = await fetchWithHeadless(fullUrl, site, config);
        } else {
          htmlContent = await fetchWithCurl(fullUrl);
        }

        crawledUrls.add(fullUrl);

        const pageTitle = getHtmlTitle(htmlContent);
        const extractedHtml = extractContent(htmlContent, site);
        const markdownContent = convertToMarkdown(extractedHtml);

        const outputPath = await saveMarkdown({
          site,
          fullUrl,
          crawlMethod,
          markdownContent,
          pageTitle,
          outputRootDir: config.output.root_dir,
        });

        if (outputPath) {
            siteIndex.push({ title: pageTitle, path: outputPath });
        }

      } catch (error: any) {
        logger.error('Failed to crawl or process URL', { url: fullUrl, error: { message: error.message, stack: error.stack } });
      } finally {
        if (!dryRun) {
          logger.info(`Waiting for ${config.crawl.wait_seconds} second(s)...`);
          await sleep(config.crawl.wait_seconds);
        }
      }
    }

    if (siteIndex.length > 0 && !dryRun) {
        await generateIndexFile(site, config.output.root_dir, siteIndex);
    }
  }
}

export async function extractUrls(options: ExtractUrlsOptions) {
  // This function is called from CLI before logger is fully configured,
  // so we stick to console for user-facing messages.
  console.log('Extracting URLs with options:', options);
  const { input, output, baseUrl } = options;

  try {
    const htmlContent = await fs.readFile(input, 'utf-8');
    const extractedPaths = await _internal_extractUrls(htmlContent, baseUrl);
    
    const urlList = extractedPaths.join('\n');
    await fs.writeFile(output, urlList, 'utf-8');

    console.log(`Successfully extracted ${extractedPaths.length} unique URLs to ${output}`);

  } catch (error: any) {
    console.error(`Error during URL extraction:`, { error: { message: error.message, stack: error.stack } });
    process.exit(1);
  }
}

runCli();