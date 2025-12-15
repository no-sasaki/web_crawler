import * as cheerio from 'cheerio';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import { SiteConfig } from './config.js';
import { getLogger } from './logger.js';

const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
});

// Use the gfm plugin
turndownService.use(gfm);

// Add a rule to remove elements that are not visible
turndownService.addRule('removeInvisible', {
  filter: ['script', 'style', 'nav', 'footer', 'header', 'aside'],
  replacement: () => '',
});

/**
 * Extracts the text content of the <title> tag from an HTML string.
 * @param html - The HTML content of the page.
 * @returns The page title.
 */
export function getHtmlTitle(html: string): string {
  const $ = cheerio.load(html);
  return $('title').text() || 'Untitled';
}

/**
 * Applies a series of normalization rules to a Markdown string to clean it up.
 * @param markdown - The input Markdown string.
 * @returns The normalized Markdown string.
 */
export function normalizeMarkdown(markdown: string): string {
  let normalized = markdown;

  // 1. Normalize 3 or more consecutive newlines to 2
  normalized = normalized.replace(/\n{3,}/g, '\n\n');

  // 2. Remove redundant consecutive horizontal rules
  normalized = normalized.replace(/(-{3,}\s*){2,}/g, '---');

  // 3. Remove empty links `[](url)` and images `![](url)`
  normalized = normalized.replace(/\[]\((.*?)\)/g, '');
  normalized = normalized.replace(/!\[]\((.*?)\)/g, '');

  // 4. Remove invisible characters (like zero-width space)
  normalized = normalized.replace(/[\u200B-\u200D\uFEFF]/g, '');

  // 5. Trim whitespace from each line to avoid mixed indentation
  normalized = normalized
    .split('\n')
    .map(line => line.trimEnd())
    .join('\n');
    
  // 6. Final trim to remove leading/trailing whitespace
  normalized = normalized.trim();

  return normalized;
}

/**
 * Extracts the main content from an HTML string based on a list of selectors.
 * @param html - The HTML content of the page.
 * @param config - The site-specific configuration.
 * @returns The combined HTML of the selected elements.
 */
export function extractContent(html: string, config: SiteConfig): string {
  const logger = getLogger();
  const $ = cheerio.load(html);

  // Remove unwanted elements before extraction
  $('script, style, nav, footer, header, aside').remove();

  let contentHtml = '';
  config.selectors.forEach(selector => {
    $(selector).each((_, element) => {
      contentHtml += $(element).html();
    });
  });

  if (!contentHtml) {
    logger.warn('No content found for selectors, falling back to body', { selectors: config.selectors });
    // Fallback to using the body if no specific content is found
    return $('body').html() || '';
  }

  return contentHtml;
}

/**
 * Converts an HTML string to Markdown, including normalization.
 * @param html - The HTML string to convert.
 * @returns The converted and normalized Markdown string.
 */
export function convertToMarkdown(html: string): string {
  const markdown = turndownService.turndown(html);
  return normalizeMarkdown(markdown);
}
