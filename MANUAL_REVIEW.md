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

### Type Assertions (Typecasting) Review
**Rule**: Manually verify all type assertions are necessary and safe
- ❌ Unnecessary: `const str = getValue() as string` (when getValue() already returns string)
- ❌ Unsafe: `const user = data as User` (without runtime validation)
- ✅ Necessary: `const input = document.getElementById('myInput') as HTMLInputElement` (DOM narrowing)
- ✅ Safe: `const parsed = JSON.parse(str) as ParsedData` (with validation)

**Rationale**: Type assertions bypass TypeScript's type checking and can introduce runtime errors if used incorrectly.

**Review checklist for type assertions:**
1. Is the assertion actually necessary? (Could proper typing eliminate it?)
2. Is it safe? (Does runtime data actually match the asserted type?)
3. Could runtime validation be added for safety?

### No Non-Null Assertions
**Rule**: Avoid non-null assertions (`!`) - use proper null checking instead
- ❌ `const result = getValue()!.property`
- ❌ `const user = users.find(u => u.id === id)!`
- ✅ `const value = getValue(); if (value) { const result = value.property; }`
- ✅ `const user = users.find(u => u.id === id); if (!user) throw new Error('User not found');`

**Rationale**: Non-null assertions bypass TypeScript's null safety and can cause runtime errors.

### No Import Aliasing
**Rule**: Avoid import aliasing unless there are genuine naming conflicts
- ❌ `import { getUserData as fetchUserInfo } from './api'` (unnecessary)
- ❌ `import { Component as MyComponent } from 'react'` (unnecessary)
- ✅ `import { getUserData } from './api'` (clear naming)
- ✅ `import { Button as MUIButton } from '@mui/material'; import { Button } from './Button'` (genuine conflict)

**Rationale**: Import aliasing makes code harder to understand and can cause confusion about what functions actually do.

### No Conditions in Template Strings  
**Rule**: Avoid conditional expressions within template strings for CSS classes
- ❌ `className={\`base-class ${condition ? 'active' : 'inactive'}\`}`
- ❌ `className={\`flex ${isVisible && 'block'}\`}`
- ✅ `const classes = condition ? 'base-class active' : 'base-class inactive'; className={classes}`
- ✅ Use utility functions like `clsx()` or `classnames()` for complex conditional styling

**Rationale**: Keeps template strings simple and readable, makes conditional logic more explicit and easier to test.

### No Dynamic Imports
**Rule**: Avoid dynamic import() expressions - use static imports at the top level
- ❌ `const module = await import('./module.js');`
- ❌ `import('./tools.js').then(({ getCurrentRoomState }) => { ... });`
- ✅ `import { getCurrentRoomState } from './tools.js';` (at top level)
- ✅ Static imports provide better performance, bundling, and type checking

**Rationale**: Dynamic imports complicate bundling, reduce performance, and make dependencies harder to track. Static imports are analyzed at build time and provide better optimization.

---

**Note**: Automatically enforced coding rules (function parameters, type vs interface, comma delimiters, magic numbers, TODO comments, etc.) are configured in `.eslintrc.json` and do not need manual review.

