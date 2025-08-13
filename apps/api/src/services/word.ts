import { generateSecretWord } from '@20q/llm';

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console, no-undef
  console.log(`[${timestamp}] ${message}`);
};

export class WordService {
  private readonly fallbackWords = [
    'car',
'apple',
'banana',
'orange',
'sky', 
    'sun',
'pliers',
'paper clip',
'janitor',
'father',
'fish',
  ];

  async generateSecretWord(): Promise<string> {
    debugLog('🎯 CALLING: LLM word generation service');
    
    const result = await generateSecretWord();
    
    debugLog('🎯 COMPLETED: LLM word generation service');
    
    if (!result.success) {
      // Use fallback word if LLM generation fails
      const randomIndex = Math.floor(Math.random() * this.fallbackWords.length);

      return this.fallbackWords[randomIndex]!;
    }
    
    return result.result.word;
  }

  private normalizeQuestion(question: string): string {
    return question.toLowerCase().trim()
.replace(/\?$/, '');
  }

  isGuess(question: string, secretWord: string): boolean {
    const normalizedQuestion = this.normalizeQuestion(question);
    const secretWordLower = secretWord.toLowerCase();
    
    // Pattern 1: Direct word submission
    if (normalizedQuestion === secretWordLower) {
      return true;
    }

    // Pattern 2: "Is it [word]" variations
    const guessPatterns = [
      `is it ${secretWordLower}`,
      `is it a ${secretWordLower}`,
      `is it an ${secretWordLower}`,
    ];

    return guessPatterns.some((pattern) => normalizedQuestion === pattern);
  }
}

export const wordService = new WordService();
