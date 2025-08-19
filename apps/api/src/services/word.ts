import { generateSecretWord } from '@20q/llm';

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${message}`);
};

class WordService {
  async generateSecretWord(language: string): Promise<string> {
    debugLog('🎯 CALLING: LLM word generation service');
    
    const result = await generateSecretWord({ language });
    
    debugLog('🎯 COMPLETED: LLM word generation service');
    
    if (!result.success) {
      throw new Error(`Failed to generate secret word: ${result.error || 'Unknown error'}`);
    }
    
    if (!result.result) {
      throw new Error('No result returned from word generation');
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
    
    // Check if the secret word appears anywhere in the question
    return normalizedQuestion.includes(secretWordLower);
  }
}

export const wordService = new WordService();
