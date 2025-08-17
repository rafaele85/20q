import { getLLMAdapter } from './utils/adapterSelector.js';
import { loadPrompt } from './utils/promptLoader.js';
import type {
  GameStateAnalysis,
  AgentPersonality,
  StrategicQuestionResult,
} from './agent.js';

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${message}`);
};

export async function generateStrategicQuestion(
  gameState: GameStateAnalysis,
  personality: AgentPersonality,
): Promise<StrategicQuestionResult> {
  try {
    debugLog('🎯 LLM START: Strategic question generation request');
    
    const promptTemplate = loadPrompt('strategicQuestion.prompt.txt');
    
    // Build question history without player names
    const questionHistory = gameState.questionsAsked
      .map((entry, index) => `Q${index + 1}: "${entry.question}" → ${entry.answer}`)
      .join('\n');
    
    // Determine game phase
    const totalQuestions = gameState.questionsAsked.length;
    const gamePhase = totalQuestions < 5 ? 'early' : totalQuestions < 15 ? 'mid' : 'late';
    
    // Replace placeholders in the prompt
    const prompt = promptTemplate
      .replace('{questionCount}', totalQuestions.toString())
      .replace('{questionsRemaining}', gameState.questionsRemaining.toString())
      .replace('{questionHistory}', questionHistory || 'No questions asked yet')
      .replace('{personalityName}', personality.name)
      .replace('{style}', personality.style)
      .replace('{riskTolerance}', personality.riskTolerance.toString())
      .replace('{questionStrategy}', personality.questionStrategy)
      .replace('{gamePhase}', gamePhase);

    const adapter = getLLMAdapter();
    const response = await adapter.generateCompletion({
      prompt,
      model: adapter.getDefaultModel(),
    });

    debugLog('🎯 LLM COMPLETE: Strategic question generation response received');

    if (!response.success) {
      debugLog('🎯 LLM ERROR: Strategic question generation failed');
      
      return {
        success: false,
        error: response.error,
      };
    }

    // Debug: Log the raw LLM response
    debugLog('\n=== STRATEGIC QUESTION DEBUG ===');
    debugLog(`Question Count: ${totalQuestions}/20`);
    debugLog(`Personality: ${personality.name} (${personality.style})`);
    debugLog(`Raw LLM Response: ${response.response.content}`);

    // Parse the JSON response
    let parsedResponse: {
      question?: string;
      reasoning?: string;
      confidence?: number;
      shouldGuess?: boolean;
    };

    try {
      parsedResponse = JSON.parse(response.response.content.trim());
      debugLog(`Parsed JSON: ${JSON.stringify(parsedResponse)}`);
      debugLog('=== END STRATEGIC QUESTION DEBUG ===\n');
    } catch {
      debugLog('JSON PARSE ERROR');
      debugLog('=== END STRATEGIC QUESTION DEBUG ===\n');

      return {
        success: false,
        error: 'Invalid JSON response from LLM',
      };
    }

    // Validate the response structure
    if (!parsedResponse.question || typeof parsedResponse.question !== 'string') {
      return {
        success: false,
        error: 'Missing or invalid question field in LLM response',
      };
    }

    return {
      success: true,
      question: parsedResponse.question,
      reasoning: parsedResponse.reasoning || 'No reasoning provided',
      confidence: parsedResponse.confidence || 0.5,
      shouldGuess: parsedResponse.shouldGuess || false,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}
