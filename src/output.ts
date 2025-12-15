import fs from 'fs/promises';
import path from 'path';
import { SiteConfig } from './config.js';
import * as YAML from 'yaml';
import { getLogger } from './logger.js';

const FORBIDDEN_CHARS = /[\/\\:*?"<>|]/g;

interface IndexedFile {
    title: string;
    path: string;
}

/**
 * Sanitizes a page title to be used as a valid filename.
 * @param title - The original page title.
 * @returns A sanitized string suitable for a filename.
 */
export function sanitizeTitle(title: string): string {
  // A more robust site name removal would be needed for production
  // This is a simple example based on the requirements doc
  let sanitized = title.replace(/\|.*$/, '').replace(/-.*$/, '');
  sanitized = sanitized.replace(FORBIDDEN_CHARS, '_');
  sanitized = sanitized.substring(0, 100);
  sanitized = sanitized.trim();
  return sanitized || 'index';
}

interface SaveMarkdownParams {
  site: SiteConfig;
  fullUrl: string;
  crawlMethod: 'curl' | 'headless';
  markdownContent: string;
  pageTitle: string;
  outputRootDir: string;
}

/**
 * Saves the Markdown content to a file with the correct directory structure and metadata.
 * @param params - The parameters for saving the file.
 * @returns The path to the saved file, or null if an error occurred.
 */
export async function saveMarkdown(params: SaveMarkdownParams): Promise<string | null> {
  const logger = getLogger();
  const { site, fullUrl, crawlMethod, markdownContent, pageTitle, outputRootDir } = params;

  const url = new URL(fullUrl);
  const domain = url.hostname;
  const urlPath = url.pathname === '/' ? '' : url.pathname;

  const sanitized = sanitizeTitle(pageTitle);
  const filename = `${sanitized}.md`;

  const outputDir = path.join(outputRootDir, site.name, domain, urlPath);
  const outputPath = path.join(outputDir, filename);

  const metadata = {
    title: pageTitle.trim(),
    url: fullUrl,
    crawled_at: new Date().toISOString(),
    method: crawlMethod,
  };

  const fileContent = `---\n${YAML.stringify(metadata)}---\n\n${markdownContent}`;

  try {
    await fs.mkdir(outputDir, { recursive: true });
    await fs.writeFile(outputPath, fileContent, 'utf-8');
    logger.info('Successfully saved file', { outputPath });
    return outputPath;
  } catch (error: any) {
    logger.error('Error saving file', { outputPath, error: { message: error.message, stack: error.stack } });
    return null;
  }
}

/**
 * Generates an index.md file for a specific site, listing all crawled content.
 * @param site - The configuration of the site.
 * @param outputRootDir - The root directory for all output.
 * @param indexedFiles - An array of objects with title and path of crawled files.
 */
export async function generateIndexFile(site: SiteConfig, outputRootDir: string, indexedFiles: IndexedFile[]): Promise<void> {
    const logger = getLogger();
    const siteOutputDir = path.join(outputRootDir, site.name);
    const indexFilePath = path.join(siteOutputDir, 'index.md');

    let markdownContent = `# Index for ${site.name}\n\n`;
    markdownContent += 'This index lists all the content crawled for this site.\n\n';

    for (const file of indexedFiles) {
        const relativePath = path.relative(siteOutputDir, file.path);
        markdownContent += `- [${file.title}](${relativePath})\n`;
    }

    try {
        await fs.mkdir(siteOutputDir, { recursive: true }); // Ensure siteOutputDir exists for index.md
        await fs.writeFile(indexFilePath, markdownContent, 'utf-8');
        logger.info(`Generated index file for site: ${site.name}`, { path: indexFilePath });
    } catch (error: any) {
        logger.error(`Failed to generate index file for site: ${site.name}`, { path: indexFilePath, error: { message: error.message, stack: error.stack } });
    }
}
