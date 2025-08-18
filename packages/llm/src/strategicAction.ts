import { getLLMAdapter } from './utils/adapterSelector.js';
import { loadPrompt } from './utils/promptLoader.js';
import type {
  GameStateAnalysis,
  AgentPersonality,
  StrategicActionResult,
} from './agent.js';
import { DEFAULT_CONFIDENCE } from './agent.js';

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${message}`);
};

export async function generateStrategicAction(params: {
  gameState: GameStateAnalysis;
  personality: AgentPersonality;
  language: string;
}): Promise<StrategicActionResult> {
  const {
    gameState,
    personality,
    language,
  } = params;
  
  try {
    debugLog('🎯 LLM START: Strategic action generation request');
    
    const promptTemplate = loadPrompt(`strategicAction.${language}.prompt.txt`);
    
    // Build question history without player names
    const questionHistory = gameState.questionsAsked
      .map((entry, index) => `Q${index + 1}: "${entry.question}" → ${entry.answer}`)
      .join('\n');
    
    // Determine game phase based on game settings
    const totalQuestions = gameState.questionsAsked.length;
    const totalQuestionsLimit = totalQuestions + gameState.questionsRemaining;
    const EARLY_GAME_THRESHOLD_PERCENT = 0.25; // 25% of total questions
    const LATE_GAME_THRESHOLD_PERCENT = 0.75;  // 75% of total questions
    const earlyGameThreshold = Math.floor(totalQuestionsLimit * EARLY_GAME_THRESHOLD_PERCENT);
    const lateGameThreshold = Math.floor(totalQuestionsLimit * LATE_GAME_THRESHOLD_PERCENT);
    const gamePhase = totalQuestions < earlyGameThreshold ? 'early' : totalQuestions < lateGameThreshold ? 'mid' : 'late';
    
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

    debugLog('🎯 LLM COMPLETE: Strategic action generation response received');

    if (!response.success) {
      debugLog(`🎯 LLM ERROR: Strategic action generation failed - ${response.error}`);
      
      return {
        success: false,
        error: response.error,
      };
    }

    // Debug: Log the raw LLM response
    debugLog('\n=== STRATEGIC ACTION DEBUG ===');
    debugLog(`Question Count: ${totalQuestions}/20`);
    debugLog(`Personality: ${personality.name} (${personality.style}, risk: ${personality.riskTolerance})`);
    debugLog(`Raw LLM Response: ${response.response.content}`);

    // Parse the JSON response
    let parsedResponse: {
      actionType?: 'question' | 'guess';
      question?: string;
      reasoning?: string;
      confidence?: number;
    };

    try {
      parsedResponse = JSON.parse(response.response.content.trim());
      debugLog(`Parsed JSON: ${JSON.stringify(parsedResponse)}`);
      debugLog('=== END STRATEGIC ACTION DEBUG ===\n');
    } catch {
      debugLog('JSON PARSE ERROR');
      debugLog('=== END STRATEGIC ACTION DEBUG ===\n');

      return {
        success: false,
        error: 'Invalid JSON response from LLM',
      };
    }

    // Validate the response structure
    if (!parsedResponse.actionType || !['question', 'guess'].includes(parsedResponse.actionType)) {
      return {
        success: false,
        error: 'Missing or invalid actionType field in LLM response',
      };
    }

    if (!parsedResponse.question || typeof parsedResponse.question !== 'string') {
      return {
        success: false,
        error: 'Missing or invalid question field in LLM response',
      };
    }

    return {
      success: true,
      actionType: parsedResponse.actionType,
      question: parsedResponse.question,
      reasoning: parsedResponse.reasoning || 'No reasoning provided',
      confidence: parsedResponse.confidence || DEFAULT_CONFIDENCE,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}
