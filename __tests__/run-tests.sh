#!/bin/bash

# LLM Test Runner for 20Q Game
# Tests question validation and game master accuracy

echo "🧪 20Q LLM Test Suite"
echo "====================="

# Check if OpenAI API key is set
if [ -z "$OPENAI_API_KEY" ]; then
    echo "❌ Error: OPENAI_API_KEY environment variable is not set"
    echo "Please set your OpenAI API key: export OPENAI_API_KEY=your_key_here"
    exit 1
fi

echo "✅ OpenAI API key found"
echo "🚀 Running LLM validation tests..."
echo ""

# Run the TypeScript test file
npm run test:llm