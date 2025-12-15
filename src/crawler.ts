import { chromium } from 'playwright';
import { SiteConfig, Config } from './config.js';
import { getLogger } from './logger.js';

/**
 * Fetches the content of a URL using a simple HTTP GET request.
 * Mimics the 'curl' behavior.
 * @param url - The URL to fetch.
 * @returns The HTML content of the page.
 */
export async function fetchWithCurl(url: string): Promise<string> {
  const logger = getLogger();
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36',
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.text();
  } catch (error: any) {
    logger.error('Error fetching with curl', { url, error: { message: error.message, stack: error.stack } });
    throw error;
  }
}

/**
 * Fetches the content of a URL using a headless browser (Playwright).
 * @param url - The URL to fetch.
 * @param siteConfig - The site-specific configuration.
 * @param mainConfig - The main application configuration.
 * @returns The HTML content of the page.
 */
export async function fetchWithHeadless(url: string, siteConfig: SiteConfig, mainConfig: Config): Promise<string> {
  const logger = getLogger();
  const browser = await chromium.launch();
  const page = await browser.newPage({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36'
  });

  try {
    const timeout = mainConfig.crawl.timeout_seconds * 1000;
    await page.goto(url, { timeout });

    if (siteConfig.wait_for_selector) {
      await page.waitForSelector(siteConfig.wait_for_selector, { timeout });
    }

    const content = await page.content();
    return content;
  } catch (error: any) {
    logger.error('Error fetching with headless browser', { url, error: { message: error.message, stack: error.stack } });
    throw error;
  } finally {
    await browser.close();
  }
}
