# Development Methodology

This document defines systematic processes, best practices, and methodological guidelines for the 20Q project development.

## Code Analysis & Search Methodology

### Unused Export Detection for Monorepos

**Problem**: Traditional tools like ts-prune and ts-unused-exports have poor monorepo support, causing false positives on cross-package imports and missing unused exports within individual packages.

**Solution**: Use Knip for monorepo-aware unused export detection, with fallback rules for ts-prune when needed.

#### Primary Tool: Knip (Recommended)
```bash
# Install knip for monorepo analysis
npm install --save-dev knip

# Run knip to find unused exports across entire monorepo
npx knip

# Run knip with auto-fix (review changes before committing)
npx knip --fix
```

**Advantages**:
- Native npm workspace support
- Understands cross-package dependencies
- Per-workspace configuration
- Auto-fix capability
- Actively maintained

#### Fallback Tool: ts-prune (Intra-Package Only)
When Knip is unavailable, use ts-prune with strict validation rules:

```bash
# Run from individual package directories
cd packages/types && npx ts-prune
cd packages/llm && npx ts-prune
```

**Validation Rules for ts-prune Results**:
1. **Check barrel exports first**: Before removing any export flagged as unused, verify it's not re-exported in the package's main export file (e.g., `llmIndex.ts`, `typesIndex.ts`)
2. **Verify cross-package usage**: Search for imports across the entire monorepo using `grep -r "import.*ExportName" apps packages`
3. **Library API consideration**: Exports in library packages (`types`, `llm`, `mcp`) may be intentional API surface area
4. **Manual validation required**: Never auto-remove exports based solely on ts-prune output

#### Unused Export Removal Process
1. Run detection tool (Knip preferred)
2. For each flagged export:
   - Check if re-exported in barrel files
   - Search for cross-package usage
   - Verify not part of intentional API
   - Consider future usage plans
3. Remove only confirmed unused exports
4. Run tests and type-check after removal
5. Update package exports if needed

### Systematic Hard-coded String Detection

**Problem**: Initial searches for hard-coded strings in React/TypeScript components often miss obvious user-facing text due to inadequate search patterns and over-reliance on high-level automated tools.

**Root Causes**:
1. Over-reliance on general-purpose analysis tools instead of systematic pattern-based searches
2. Inadequate regex patterns that miss React/JSX-specific text contexts
3. Lack of comprehensive multi-pattern approach
4. Missing systematic file-by-file validation

### Comprehensive Search Methodology

#### Phase 1: Multi-Pattern Grep Analysis
Execute multiple complementary searches to catch different string contexts:

```bash
# 1. JSX text content (between tags)
rg -n ">[^<{}]*[A-Za-z]{2,}[^<{}]*<" --glob "*.tsx"

# 2. Quoted attribute strings (placeholders, labels, titles)
rg -n "\"[A-Z][^\"]*[a-z][^\"]*\"" --glob "*.tsx"

# 3. Common UI patterns
rg -n "placeholder=|title=|aria-label=|alt=" --glob "*.tsx"

# 4. All-caps UI strings (HOST, OK, CANCEL, etc.)
rg -n "\"[A-Z][A-Z]+\"" --glob "*.tsx"

# 5. Multi-word phrases with punctuation
rg -n "[A-Z][a-z]+\s+[A-Z][a-z]*[:\.\!?]" --glob "*.tsx"

# 6. Specific known UI patterns
rg -n "Room:|Players|Turn Order|Game Language|Question History|Thinking|No questions|Start the conversation" --glob "*.tsx"
```

#### Phase 2: Context-Aware Validation
```bash
# Check strings in user-facing contexts
rg -n -A2 -B2 "className.*text|placeholder|title|aria-label" --glob "*.tsx"
```

#### Phase 3: Systematic File Review
For critical UI components, perform manual validation:
- Form labels and placeholders

## TypeScript Best Practices

### Index Signature Property Access
**Rule**: When accessing properties on objects with index signatures (e.g., `Record<string, T>`), ALWAYS use bracket notation instead of dot notation.

**Reason**: TypeScript requires bracket notation for properties accessed via index signatures to ensure type safety.

**Examples**:
```typescript
// ❌ WRONG - TypeScript error with index signatures
const AGENT_PERSONALITIES: Record<string, AgentPersonality> = { ... };
const personality = AGENT_PERSONALITIES.sherlock; // Error: must use bracket notation

// ✅ CORRECT - Use bracket notation
const personality = AGENT_PERSONALITIES['sherlock'];
```

**When this applies**:
- `Record<string, T>` types
- Objects with `[key: string]: T` index signatures
- Any object type where properties are accessed dynamically by string keys

### Non-Null Assertions and Import Aliasing
**Rule**: Avoid non-null assertions (`!`) and import aliasing unless absolutely necessary.

**Rationale**: 
- Non-null assertions bypass TypeScript's null safety and can cause runtime errors
- Import aliasing makes code harder to understand and can cause naming confusion

**Examples**:
```typescript
// ❌ WRONG - Non-null assertion bypasses safety
const result = someFunction()!.property;

// ✅ CORRECT - Proper null checking
const result = someFunction();
if (result) {
  const property = result.property;
}

// ❌ WRONG - Unnecessary import aliasing
import { getUserData as fetchUserInfo } from './api';

// ✅ CORRECT - Clear, descriptive naming
import { getUserData } from './api';
// Or if naming conflict, rename the function itself
```

**Exceptions**:
- Import aliasing is acceptable only when there are genuine naming conflicts between modules
- Non-null assertions are acceptable only when you have absolute certainty (e.g., after explicit null checks)
- Status messages and notifications
- Button text and navigation labels
- Modal titles and descriptions
- Error messages and help text

#### Phase 4: Testing Pattern Effectiveness
Always validate search patterns against known examples before relying on results:
```bash
# Test pattern against known strings first
echo "No questions yet." | rg "No questions"
echo "<span>HOST</span>" | rg ">[^<{}]*[A-Za-z]{2,}[^<{}]*<"
```

### Key Principles
1. **Never rely on single search patterns** - Different contexts require different approaches
2. **Be systematic, not automated** - Use precise technical patterns over high-level instructions  
3. **Validate with known examples** - Test search effectiveness before trusting results
4. **Account for React/JSX syntax** - JSX has specific patterns different from plain HTML
5. **Manual spot-check critical files** - Automated searches should be followed by targeted manual review

---

## Development Process

### Iterative Development Approach
- **Small iterations**: Maximum 3 files, maximum 50 lines per iteration
- **100% working code**: Each iteration must produce fully functional, tested code
- **Follow TODO.md**: Use step-by-step implementation tracking
- **Clear communication**: When submitting changes, first describe the logic in clear English, then provide the code diff

### Iteration Completion Checklist

#### Pre-Completion Checks (Auto-run):
- [ ] Run `npm run check-all` to verify no TypeScript errors, linting issues, or unused code
  - **NEVER** run `npx tsc --noEmit` or `npm run lint` separately - always use `check-all`
- [ ] Check all modified .ts files against MANUAL_REVIEW.md rules
  - No explicit return types
  - No default parameters  
  - No expressions in return statements
- [ ] Provide acceptance criteria and testing instructions for the user
- [ ] Ask for user confirmation that the iteration goal is achieved and working as expected

#### After User Confirmation:
- [ ] Update TODO.md checkboxes
- [ ] Update CLAUDE.md Current Status section with iteration summary  
- [ ] Create git commit with descriptive message (auto-run without confirmation)
- [ ] Verify no uncommitted changes remain (git status should be clean)

---

## Development Environment

### Full Clean Rebuild Process

**CRITICAL**: When performing clean rebuilds, only delete project `dist` folders, never `node_modules/*/dist` folders.

**Correct Clean Build Process:**
```bash
# ❌ WRONG - Deletes node_modules dist folders, breaks packages like Socket.IO
find . -name "dist" -type d -exec rm -rf {} + 2>/dev/null || true

# ✅ CORRECT - Only deletes project dist folders
find . -name "dist" -type d -not -path "./node_modules/*" -exec rm -rf {} + 2>/dev/null || true
find . -name "*.tsbuildinfo" -type f -delete 2>/dev/null || true

# Build in dependency order
cd packages/types && npm run build
cd ../llm && npm run build  
cd ../../apps/api && npm run build
cd ../web && npm run build
```

**Why This Matters:**
- Many npm packages (Socket.IO, Vite, etc.) ship with pre-compiled `dist` folders
- Deleting `node_modules/*/dist` breaks these packages and causes "Cannot find declaration file" errors
- These packages don't have build scripts and won't recreate missing `dist` folders
- Only project `dist` folders should be cleaned for rebuilds

**If You Accidentally Delete node_modules Dist Folders:**
```bash
# Complete reinstall required
rm -rf node_modules
npm install
```

### Starting Development Environment

**Primary Method - Start Both Services:**
```bash
cd /path/to/20q
npm run dev
```
This runs both the API server (port 3000) and web frontend (port 5173+) simultaneously.

**Development vs Production Modes:**

The project supports two distinct runtime modes through conditional exports:

**Development Mode** (Default):
- Imports resolve to source files (src/) for instant changes
- No manual rebuilds needed when changing package dependencies
- Debug logging changes appear immediately
- Uses `tsx --conditions=development` for TypeScript execution

**Production Mode**:
- Imports resolve to compiled files (dist/) for optimized performance
- Requires build step before starting
- Uses `node` for JavaScript execution
- Production-ready with type checking and optimization

**Mode Switching:**
```bash
# Development (instant changes, source files)
npm run dev

# Production (optimized, compiled files)
npm run build  # First compile all packages
npm run start  # Then start production server
```

**CRITICAL RULE**: NEVER run services on non-standard ports:
- API Server: http://localhost:3000 (ONLY)
- Frontend: http://localhost:5173 (ONLY) 
- If ports are in use, ALWAYS kill existing processes instead of using alternative ports
- Using non-standard ports breaks Socket.IO connections and causes configuration issues

**Alternative - Start Individually:**
```bash
# Terminal 1 - API Server
cd apps/api
npm run dev
# Server starts on http://localhost:3000

# Terminal 2 - Web Frontend  
cd apps/web
npm run dev
# Frontend starts on http://localhost:5173
```

### Stopping/Restarting Development Servers

**If you get "port already in use" errors:**

1. **Find exact PIDs using the ports:**
   ```bash
   # Find which PID is using port 3000 (API)
   netstat -ano | findstr :3000
   
   # Find which PID is using port 5173 (Frontend)  
   netstat -ano | findstr :5173
   ```

2. **Kill only the specific PIDs blocking the ports:**
   ```bash
   # Kill specific process by PID (replace XXXX with actual PID from step 1)
   # Windows Git Bash syntax:
   taskkill //PID XXXX //F
   
   # Example: If PID 11640 is using port 3000:
   taskkill //PID 11640 //F
   ```

3. **Verify ports are freed:**
   ```bash
   # Should return no results if ports are free
   netstat -ano | findstr :3000
   netstat -ano | findstr :5173
   ```

### Development URLs
- **API Server**: http://localhost:3000
- **API Health Check**: http://localhost:3000/health
- **Frontend**: http://localhost:5173
- **Socket.IO Connection**: Frontend connects to API via WebSocket on port 3000

### Verifying Setup
```bash
# Test API health endpoint
curl http://localhost:3000/health
# Should return: {"status":"ok","timestamp":"..."}

# Check all services pass linting and type checking
npm run check-all
```

---

## Code Style Guidelines

### Named Exports Only
**Rule**: Use named exports for all React components and modules. Only use default exports when required by the framework (e.g., Next.js pages).

- ❌ `export default MyComponent;`
- ✅ `export { MyComponent };` or `export const MyComponent = () => { ... };`

**Rationale**: Named exports provide better IDE support, clearer imports, and make refactoring easier.

### No Defaults or Fallbacks for Business Properties
**Rule**: Never use fallback values, default parameters, or placeholder values for business-critical properties like avatars, names, or game state.

- ❌ `userAvatar={getUserAvatar() || '👤'}`
- ❌ `const [avatar, setAvatar] = useState('👤')`
- ❌ `function createPlayer(name = 'Player') { ... }`
- ✅ `userAvatar={getUserAvatar()}` (let it be undefined if no avatar)
- ✅ `const [avatar, setAvatar] = useState('')`
- ✅ `function createPlayer(name: string) { ... }`

**Rationale**: Defaults mask real issues, hide missing data validation, and create unpredictable behavior. Business properties should be explicitly provided or the code should handle the absence properly.

### Never Export "For Future Use"
**Rule**: NEVER export functions, types, or variables with the justification "if needed in future" or "might be useful later".

- ❌ `export const getConfig = () => config; // Export for future use`
- ❌ `export interface FutureInterface { ... } // Might be needed later`
- ✅ Only export what is currently used or part of a documented public API

**Rationale**: 
- "Future exports" become dead code that accumulates over time
- They create false positives in unused export detection
- They violate YAGNI (You Aren't Gonna Need It) principle
- If truly needed in future, they can be exported when actually required

**Process**: If you find yourself about to export something "just in case", stop and remove it. Export only when there's immediate, concrete usage.

---

## Architecture Goals
- TypeScript with strict type checking
- Modular, extensible codebase
- Clean separation of concerns
- Avoid using classes; prefer modules and arrow functions over classes and methods

---

## Development Mode Testing Methodology

### ❌ Invalid Testing Approaches

**Never create standalone JS test scripts** to test development mode functionality. Examples of invalid approaches:

```javascript
// ❌ INVALID - This does NOT test dev mode
import { someFunction } from '@20q/package';
someFunction(); // This just runs once, doesn't test running services
```

**Why this is wrong:**
- Standalone scripts don't test running services
- They don't prove instant changes work in actual running applications
- They test import resolution once, not ongoing development workflow

### ✅ Valid Development Mode Testing

**Correct approach**: Test changes in **running services** only:

1. **Start the actual service** (API server, web client, MCP agent)
2. **Make a source code change** to a dependency package
3. **Verify the change appears in the running service's logs**
4. **This proves dev mode instant changes work**

**Example valid test flow:**
```bash
# 1. Start API server in dev mode
npm run dev

# 2. Modify packages/llm/src/gamemaster.ts (add debug log)
# 3. Trigger LLM usage through the RUNNING API server 
#    (create game room, ask question via web client)
# 4. Verify new debug log appears in API server output
```

**Valid test triggers:**
- Web client actions (create room, ask questions)
- API endpoints (health checks, Socket.IO events)  
- Agent connections (start MCP agent)

**The key principle**: Always test changes within **running services**, never isolated scripts.