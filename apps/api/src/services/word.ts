import { generateSecretWord } from '@20q/llm';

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

  private readonly questionAnswers: Record<string, string[]> = {
    'car': ['is it a vehicle'],
    'apple': [
      'can you hold it in your hand',
      'is it edible',
      'is it red',
    ],
    'banana': [
      'can you hold it in your hand',
      'is it edible',
      'is it yellow',
    ],
    'orange': ['can you hold it in your hand', 'is it edible'],
    'sky': [],
    'sun': ['is it hot'],
    'pliers': ['can you hold it in your hand', 'does it grip things'],
    'paper clip': ['can you hold it in your hand'],
    'janitor': ['is it a person'],
    'father': ['is it a person', 'is it a family relationship'],
    'fish': ['is it alive'],
  };

  async generateSecretWord(): Promise<string> {
    const result = await generateSecretWord();
    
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

  validateQuestion(word: string, question: string): 'yes' | 'no' | 'unknown' | 'irrelevant' {
    const normalizedQuestion = this.normalizeQuestion(question);
    const wordQuestions = this.questionAnswers[word.toLowerCase()];
    
    if (!wordQuestions) {
      return 'unknown';
    }

    // Check if the question matches any of the predefined questions for this word
    const isMatch = wordQuestions.some((predefinedQ) => 
      normalizedQuestion === predefinedQ.toLowerCase());

    return isMatch ? 'yes' : 'no';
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
