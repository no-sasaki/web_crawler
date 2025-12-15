import { z } from 'zod';
import fs from 'fs/promises';
import * as yaml from 'yaml';
import { getLogger } from './logger.js';

// Site configuration schema
const SiteConfigSchema = z
  .object({
    name: z.string(),
    base_url: z.string().url(),
    method: z.enum(['curl', 'headless']),
    selectors: z.array(z.string()),
    urls_file: z.string().optional(),
    urls_from_html: z.string().optional(),
    wait_for_selector: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.urls_file && !data.urls_from_html) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['urls_file'],
        message: 'Either urls_file or urls_from_html must be provided.',
      });
    }
    if (data.urls_file && data.urls_from_html) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['urls_file'],
        message: 'Only one of urls_file or urls_from_html can be provided.',
      });
    }
  });

// Main configuration schema
const ConfigSchema = z.object({
  output: z.object({
    root_dir: z.string(),
    log_file: z.string(),
  }),
  crawl: z.object({
    wait_seconds: z.number().positive(),
    timeout_seconds: z.number().positive(),
  }),
  sites: z.array(SiteConfigSchema),
});

// Infer the types from Zod schemas
export type SiteConfig = z.infer<typeof SiteConfigSchema>;
export type Config = z.infer<typeof ConfigSchema>;

/**
 * Loads, parses, and validates the configuration file.
 * @param configPath - The path to the YAML configuration file.
 * @returns A promise that resolves to the validated configuration object.
 */
export async function loadConfig(configPath: string): Promise<Config> {
  try {
    const fileContent = await fs.readFile(configPath, 'utf-8');
    const parsedConfig = yaml.parse(fileContent);
    const validatedConfig = ConfigSchema.parse(parsedConfig);
    return validatedConfig;
  } catch (error) {
    // Logger might not be initialized yet, so we still use console.error
    if (error instanceof z.ZodError) {
      console.error('Configuration validation failed:', error.flatten());
    } else {
      console.error('Failed to load or parse configuration file:', error);
    }
    throw new Error('Configuration error.');
  }
}
