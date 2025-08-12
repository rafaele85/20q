import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const currentFile = fileURLToPath(import.meta.url);
const currentDir = dirname(currentFile);

export const loadPrompt = (promptFileName: string): string => {
  // Resolve to prompts directory (will be in dist/prompts after build)
  const promptPath = join(currentDir, '..', 'prompts', promptFileName);
  
  try {
    return readFileSync(promptPath, 'utf-8');
  } catch (error) {
    throw new Error(`Failed to load prompt file "${promptFileName}": ${error instanceof Error ? error.message : String(error)}`);
  }
};
