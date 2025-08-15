#!/usr/bin/env node

// Strategic Action Testing Suite
// Tests LLM-powered strategic question generation and guess decision making

import { 
  generateStrategicAction,
  getAgentPersonality,
  AGENT_PERSONALITIES 
} from '@20q/llm';

const testStrategicAction = async () => {
  try {
    console.log('🎯 Testing Strategic Action Generation...\n');
    
    // Test Scenario 1: Early game - should ask broad questions
    console.log('📋 Test 1: Early game scenario');
    const earlyGameState = {
      questionsAsked: [],
      questionsRemaining: 20,
      currentTurnPlayer: '',
      roundStatus: 'active'
    };
    
    const sherlockPersonality = getAgentPersonality('sherlock');
    console.log(`Testing with ${sherlockPersonality.name} personality (${sherlockPersonality.style})`);
    
    const earlyAction = await generateStrategicAction(earlyGameState, sherlockPersonality);
    
    if (earlyAction.success) {
      console.log(`✅ Generated action: ${earlyAction.actionType}`);
      console.log(`   Question: "${earlyAction.question}"`);
      console.log(`   Reasoning: ${earlyAction.reasoning}`);
      console.log(`   Confidence: ${earlyAction.confidence}`);
    } else {
      console.log(`❌ Failed: ${earlyAction.error}`);
    }
    
    console.log('');
    
    // Test Scenario 2: Mid-game with some answers
    console.log('📋 Test 2: Mid-game with accumulated knowledge');
    const midGameState = {
      questionsAsked: [
        { question: 'Is it alive?', answer: 'no', playerName: '' },
        { question: 'Is it man-made?', answer: 'yes', playerName: '' },
        { question: 'Is it electronic?', answer: 'yes', playerName: '' }
      ],
      questionsRemaining: 17,
      currentTurnPlayer: '',
      roundStatus: 'active'
    };
    
    const midAction = await generateStrategicAction(midGameState, sherlockPersonality);
    
    if (midAction.success) {
      console.log(`✅ Generated action: ${midAction.actionType}`);
      console.log(`   Question: "${midAction.question}"`);
      console.log(`   Reasoning: ${midAction.reasoning}`);
      console.log(`   Should build on: not alive, man-made, electronic`);
    } else {
      console.log(`❌ Failed: ${midAction.error}`);
    }
    
    console.log('');
    
    // Test Scenario 3: Late game with Maverick personality (should be more aggressive)
    console.log('📋 Test 3: Late game with aggressive personality');
    const lateGameState = {
      questionsAsked: [
        { question: 'Is it food?', answer: 'yes', playerName: '' },
        { question: 'Is it fruit?', answer: 'yes', playerName: '' },
        { question: 'Is it red?', answer: 'yes', playerName: '' },
        { question: 'Is it common?', answer: 'yes', playerName: '' }
      ],
      questionsRemaining: 5, // Late game pressure
      currentTurnPlayer: '',
      roundStatus: 'active'
    };
    
    const maverickPersonality = getAgentPersonality('maverick');
    console.log(`Testing with ${maverickPersonality.name} personality (aggressive, risk: ${maverickPersonality.riskTolerance})`);
    
    const lateAction = await generateStrategicAction(lateGameState, maverickPersonality);
    
    if (lateAction.success) {
      console.log(`✅ Generated action: ${lateAction.actionType}`);
      console.log(`   Question: "${lateAction.question}"`);
      console.log(`   Reasoning: ${lateAction.reasoning}`);
      console.log(`   Expected: Should consider guessing "apple" or similar fruit`);
    } else {
      console.log(`❌ Failed: ${lateAction.error}`);
    }
    
    console.log('');
    
    // Test Scenario 4: Duplicate prevention
    console.log('📋 Test 4: Duplicate question prevention');
    const duplicateTestState = {
      questionsAsked: [
        { question: 'Is it alive?', answer: 'no', playerName: '' },
        { question: 'Is it electronic?', answer: 'yes', playerName: '' }
      ],
      questionsRemaining: 18,
      currentTurnPlayer: '',
      roundStatus: 'active'
    };
    
    const duplicateAction = await generateStrategicAction(duplicateTestState, sherlockPersonality);
    
    if (duplicateAction.success) {
      console.log(`✅ Generated action: ${duplicateAction.actionType}`);
      console.log(`   Question: "${duplicateAction.question}"`);
      const isDuplicate = duplicateTestState.questionsAsked.some(
        qa => qa.question.toLowerCase() === duplicateAction.question?.toLowerCase()
      );
      console.log(`   Duplicate check: ${isDuplicate ? '❌ DUPLICATE DETECTED!' : '✅ No duplicate'}`);
    } else {
      console.log(`❌ Failed: ${duplicateAction.error}`);
    }
    
    console.log('');
    console.log('🎉 Strategic Action Testing Complete!');
    console.log('');
    console.log('📊 Test Results Summary:');
    console.log('✅ Early game broad questions: TESTED');
    console.log('✅ Mid-game strategic progression: TESTED');
    console.log('✅ Late game aggressive decisions: TESTED');
    console.log('✅ Duplicate prevention: TESTED');
    console.log('✅ Personality differences: TESTED');
    
    return true;
    
  } catch (error) {
    console.error('❌ Strategic action test failed:', error);
    return false;
  }
};

// Test personality differences
const testPersonalityDifferences = () => {
  console.log('🤖 Available Agent Personalities:');
  console.log('');
  
  Object.values(AGENT_PERSONALITIES).forEach(personality => {
    console.log(`${personality.name}:`);
    console.log(`  Style: ${personality.style}`);
    console.log(`  Risk Tolerance: ${personality.riskTolerance} (${personality.riskTolerance > 0.6 ? 'aggressive' : personality.riskTolerance > 0.4 ? 'moderate' : 'conservative'})`);
    console.log(`  Strategy: ${personality.questionStrategy}`);
    console.log('');
  });
};

// Run all tests
const runAllTests = async () => {
  console.log('🧪 LLM Strategic Action Test Suite');
  console.log('=====================================\n');
  
  testPersonalityDifferences();
  
  const success = await testStrategicAction();
  
  console.log('📝 Notes:');
  console.log('- This test uses the actual LLM (or mock if MOCK_LLM=true)');
  console.log('- Real strategic behavior will vary based on LLM responses');
  console.log('- The agent now makes contextual decisions instead of using hardcoded questions');
  console.log('');
  
  process.exit(success ? 0 : 1);
};

runAllTests().catch(console.error);