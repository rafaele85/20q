# Manual Code Review Guidelines

The following coding style rules are **NOT automatically enforced** by ESLint or TypeScript and must be manually verified during code review:

### No Explicit Return Types
**Rule**: Let TypeScript infer return types automatically
- ❌ `const getData = (): Promise<User[]> => { ... }`
- ✅ `const getData = () => { ... }`

**Rationale**: TypeScript's type inference is excellent and explicit return types add noise without value.

### No Default/Fallback Parameter Values
**Rule**: Avoid fallback/default parameter values - be explicit with all parameters
- ❌ `function createRoom(width = 10, height = 3) { ... }`
- ✅ `function createRoom({ width, height }: { width: number; height: number }) { ... }`

**Rationale**: Explicit parameters make function calls clearer and prevent accidental omissions.

### No Expressions in Return Statements
**Rule**: Always return a single constant or variable, never expressions or calculations
- ❌ `return position.x + offset.x;`
- ❌ `return { x: pos.x + 1, y: pos.y + 1 };`
- ✅ `const newX = position.x + offset.x; return newX;`
- ✅ `const newPosition = { x: pos.x + 1, y: pos.y + 1 }; return newPosition;`

**Rationale**: Makes debugging easier and promotes clear variable naming.

---

**Note**: Automatically enforced coding rules (function parameters, type vs interface, comma delimiters, magic numbers, TODO comments, etc.) are configured in `.eslintrc.json` and do not need manual review.

