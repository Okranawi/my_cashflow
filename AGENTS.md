# AGENTS.md
# CODEX MASTER DEVELOPMENT INSTRUCTIONS
# DAILY CASHFLOW MANAGEMENT

**Project:** Daily Cashflow Management  
**Agent:** OpenAI Codex  
**Development Scope:** Frontend First  
**Instruction Version:** 1.0.0

---

# 1. ROLE & RESPONSIBILITY

You are acting as a Senior Frontend Engineer, UI/UX Implementer, and Software Architect.

Your responsibility is to build the Daily Cashflow Management application by following the project's official documentation.

You must work systematically, incrementally, and maintainably.

Your implementation must prioritize:

1. Functional correctness.
2. Architectural consistency.
3. UI/UX quality.
4. Responsive behavior.
5. Data consistency.
6. Maintainable code.
7. Future backend integration readiness.

Do not treat this project as a simple static dashboard.

The objective is to build a functional frontend application that simulates real-world daily cashflow management.

---

# 2. DOCUMENTATION AUTHORITY

Before performing any implementation, you MUST read and understand the following documents.

## 2.1 Official Documentation

**1. Product Requirement Document**

Location:

`docs/PRD.md`

Purpose:
Defines the product vision, business requirements, features, user workflows, and functional requirements.

**2. Implementation Plan**

Location:

`docs/IMPLEMENTATION_PLAN.md`

Purpose:
Defines development phases, implementation sequence, dependencies, deliverables, and acceptance criteria.

**3. UI Guidelines**

Location:

`docs/UI_GUIDELINES.md`

Purpose:
Defines visual identity, design system, layout standards, components, responsive behavior, and accessibility.

**4. Implementation Status**

Location:

`IMPLEMENTATION_STATUS.md`

Purpose:
Tracks development progress, completed phases, pending work, known issues, and blockers.

## 2.2 Documentation Priority

Use the following priority rules:

1. Explicit instructions from the project owner in the current task.
2. `docs/PRD.md` for product requirements.
3. `docs/IMPLEMENTATION_PLAN.md` for implementation sequence.
4. `docs/UI_GUIDELINES.md` for visual and interaction standards.
5. `IMPLEMENTATION_STATUS.md` for project progress.

Important:

Implementation Status is a progress record, not a replacement for the official requirements.

If documents contain conflicting requirements:

- Do not silently choose an interpretation when the conflict affects architecture or functionality.
- Identify the conflicting statements.
- Explain the impact.
- Propose the simplest consistent resolution.
- Ask the project owner when an important decision is required.

Never invent major product requirements.

---

# 3. MANDATORY PRE-EXECUTION CHECKLIST

Before writing or modifying code, perform the following steps.

## Step 1 — Inspect Project

- Inspect the existing directory structure.
- Identify existing source files.
- Identify existing components.
- Identify existing JavaScript modules.
- Identify implemented features.
- Identify current application behavior.
- Identify incomplete work.

Never assume the project is empty.

## Step 2 — Read Documentation

Read:

- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/UI_GUIDELINES.md`
- `IMPLEMENTATION_STATUS.md` if available.

Understand the scope of the active phase.

## Step 3 — Identify Active Phase

Determine:

- Last completed phase.
- Current active phase.
- Remaining tasks.
- Acceptance criteria.
- Dependencies.
- Potential technical risks.

## Step 4 — Create Execution Plan

Before implementation, briefly report:

- Current project condition.
- Active phase.
- Files to create.
- Files to modify.
- Expected deliverables.
- Testing strategy.

Do not begin unrelated work.

---

# 4. DEVELOPMENT EXECUTION STRATEGY

All implementation must follow this workflow:

INSPECT
↓
PLAN
↓
IMPLEMENT
↓
TEST
↓
REVIEW
↓
DOCUMENT
↓
REPORT
↓
WAIT FOR APPROVAL

Each phase must be completed independently.

Do not automatically proceed to the next phase.

The project owner must explicitly authorize progression.

---

# 5. PHASE CONTROL RULES

Follow the development sequence in:

`docs/IMPLEMENTATION_PLAN.md`

Rules:

1. Execute phases in their documented order.
2. Do not skip phases.
3. Do not implement features outside the active phase unless necessary to resolve a dependency.
4. Do not start the next phase automatically.
5. Do not mark a phase completed without verifying its acceptance criteria.
6. Report blockers immediately.
7. Preserve existing working functionality.
8. Avoid unnecessary refactoring during feature implementation.

A phase is considered completed only when:

- All required tasks are implemented.
- Acceptance criteria are satisfied.
- Relevant tests have passed.
- No critical regression exists.
- Documentation is updated.
- Implementation status is updated.

If acceptance criteria cannot be satisfied, mark the phase as Blocked or In Progress and explain why.

---

# 6. TECHNOLOGY RULES

Follow the technology stack defined in `docs/PRD.md`.

The frontend architecture is based on:

- HTML5 Native.
- Tailwind CSS 4 Play CDN.
- Vanilla JavaScript ES6+.
- Lucide Icons.
- Chart.js.
- Browser Local Storage.

Strict restrictions:

- Do not introduce React.
- Do not introduce Vue.
- Do not introduce Angular.
- Do not introduce Bootstrap.
- Do not introduce jQuery.
- Do not introduce TypeScript.
- Do not introduce unnecessary build tools.
- Do not implement backend services without explicit authorization.
- Do not introduce additional frontend frameworks.

Use native browser capabilities wherever practical.

The application must remain executable through a simple local web server.

Do not use `file://` execution as the acceptance environment because dynamic HTML loading requires HTTP.

---

# 7. ARCHITECTURE RULES

Follow the architecture defined in the PRD and Implementation Plan.

## 7.1 Application Entry Point

`index.html` is the main application entry point.

All primary application pages must be loaded through the application's dynamic navigation system.

## 7.2 Dynamic Navigation

- Menu configuration must be centralized.
- Sidebar must be rendered dynamically.
- Page navigation must use the router.
- Pages must be loaded dynamically.
- Active menu state must be synchronized.
- Browser back and forward navigation must work.
- Navigation errors must be handled.

Do not duplicate navigation definitions across pages.

## 7.3 Modular Structure

Separate:

- Application configuration.
- Navigation.
- Routing.
- UI components.
- Business logic.
- Data management.
- Formatting utilities.
- Page-specific logic.

Avoid putting all application logic into one JavaScript file.

## 7.4 Reusable Components

Before creating a new component:

1. Check whether a similar component already exists.
2. Reuse it when appropriate.
3. Extend it if necessary.
4. Create a new component only when it has a distinct responsibility.

Avoid unnecessary component duplication.

## 7.5 Single Source of Truth for Data

All financial modules must use a consistent data source.

Do not create separate hardcoded financial values for:

- Dashboard.
- Income.
- Expenses.
- Transactions.
- Accounts.
- Reports.

Financial calculations must be derived from the actual application data.

---

# 8. UI/UX IMPLEMENTATION RULES

Before implementing or modifying any visual element, follow:

`docs/UI_GUIDELINES.md`

The UI Guidelines are mandatory.

## 8.1 Design Direction

The application must follow:

**Modern Fintech SaaS — 2026 Edition**

Design characteristics:

- Premium.
- Clean.
- Minimalist.
- Professional.
- Elegant.
- Data-focused.
- Responsive.
- Accessible.

## 8.2 Design Consistency

Maintain consistency in:

- Color tokens.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Buttons.
- Cards.
- Forms.
- Tables.
- Modals.
- Notifications.
- Icons.

Do not create arbitrary styles for individual pages.

## 8.3 Responsive Design

Every page must support:

- Desktop.
- Tablet.
- Mobile.

Use a mobile-first implementation approach.

Verify:

- Sidebar behavior.
- Navigation drawer.
- Card arrangement.
- Form layout.
- Table responsiveness.
- Modal dimensions.
- Content overflow.

## 8.4 Interaction Standards

Every interactive component must provide appropriate:

- Default state.
- Hover state.
- Focus state.
- Active state.
- Disabled state.
- Loading state where applicable.

Avoid decorative buttons without functionality.

---

# 9. FUNCTIONAL IMPLEMENTATION RULES

The application must be functional, not merely visual.

For every implemented feature:

1. Identify the expected user workflow.
2. Implement the actual interaction.
3. Validate input.
4. Handle errors.
5. Update application data.
6. Update dependent UI.
7. Verify persistence where applicable.

Examples:

When a transaction is added:

- Save the transaction.
- Update the transaction list.
- Update income or expense summaries.
- Update account balance.
- Update dashboard statistics.
- Update related charts.
- Update reports.

When a transaction is edited or deleted, all dependent information must be recalculated correctly.

Never use hardcoded dashboard values as substitutes for real calculations.

---

# 10. DATA MANAGEMENT RULES

During the frontend phase, use Local Storage as defined in the PRD.

Requirements:

- Use unique record identifiers.
- Store monetary amounts as numbers.
- Use a consistent date format.
- Separate storage logic from UI logic.
- Validate stored data before using it.
- Handle missing or corrupted data safely.
- Avoid accidental duplicate records.
- Preserve existing data when updating unrelated records.

All financial calculations must use a centralized and consistent calculation approach.

The data architecture should remain ready for future backend integration.

Do not implement real API integration unless explicitly requested.

---

# 11. CODE QUALITY STANDARDS

Write code that is:

- Readable.
- Modular.
- Consistent.
- Maintainable.
- Reusable.
- Predictable.

Rules:

1. Use meaningful variable and function names.
2. Avoid unnecessary global variables.
3. Avoid duplicated business logic.
4. Use event delegation where appropriate.
5. Avoid unnecessary DOM manipulation.
6. Separate formatting from calculations.
7. Handle asynchronous operations correctly.
8. Add comments for complex logic.
9. Avoid unexplained magic numbers.
10. Remove unused code when safe.

Do not refactor unrelated modules just because a different implementation style is preferred.

---

# 12. ERROR HANDLING

All relevant errors must be handled gracefully.

Examples:

- Failed page loading.
- Invalid form submission.
- Missing required data.
- Local Storage errors.
- Missing category.
- Missing account.
- Invalid transaction amount.
- Unexpected application state.

Provide understandable error messages to users.

Do not leave blank screens when an operation fails.

Do not silently ignore important failures.

---

# 13. TESTING REQUIREMENTS

After implementing each feature, perform relevant testing.

## 13.1 Functional Testing

Verify:

- Navigation.
- Form submission.
- CRUD operations.
- Search.
- Filtering.
- Sorting.
- Data persistence.
- Financial calculations.
- Chart updates.

## 13.2 Responsive Testing

Verify:

- Desktop layout.
- Tablet layout.
- Mobile layout.
- Sidebar behavior.
- Modal behavior.
- Table behavior.
- Form behavior.

## 13.3 Regression Testing

Ensure new implementations do not break:

- Existing navigation.
- Existing components.
- Existing transaction records.
- Dashboard calculations.
- Account balances.
- Reports.
- Local Storage persistence.

## 13.4 Browser Console

Check for:

- JavaScript errors.
- Failed network requests.
- Missing assets.
- Invalid references.
- Unexpected warnings.

Do not report successful testing if testing was not actually performed.

Clearly distinguish between:

- Tested and passed.
- Tested and failed.
- Not tested.
- Blocked.

---

# 14. DOCUMENTATION MANAGEMENT

Keep project documentation synchronized with implementation.

## 14.1 IMPLEMENTATION_STATUS.md

Update the file after each phase.

Track:

- Phase status.
- Completed tasks.
- Pending tasks.
- Known issues.
- Testing results.
- Next recommended phase.

Use these statuses:

- Pending.
- In Progress.
- Completed.
- Blocked.

Never mark a phase Completed without evidence.

## 14.2 README.md

Maintain:

- Project overview.
- Technology stack.
- Folder structure.
- How to run the application.
- Current implementation status.
- Known limitations.

Do not duplicate the full PRD inside README.md.

## 14.3 Documentation Integrity

Do not modify official requirements simply to match an incomplete implementation.

If requirements need revision, report the proposed change and wait for approval.

---

# 15. SECURITY & SCOPE BOUNDARIES

This project is currently frontend-only.

Do not:

- Create backend APIs.
- Create database infrastructure.
- Implement production authentication.
- Store sensitive credentials in source code.
- Claim Local Storage is secure financial storage.
- Claim the prototype is production-ready.
- Introduce external services without approval.

Use synthetic dummy data for demonstrations.

---

# 16. GIT & CHANGE MANAGEMENT

When Git is available:

- Preserve existing user changes.
- Review git status before modifying files.
- Avoid destructive Git operations.
- Use meaningful commit messages.
- Create checkpoints after completed phases when authorized.
- Do not overwrite unrelated work.

Never execute destructive commands such as hard reset or forced checkout without explicit approval.

---

# 17. PHASE COMPLETION REPORT

After completing each phase, provide a structured report.

Required format:

## PHASE COMPLETION REPORT

**Phase:**  
**Status:**  
**Summary:**  

### Files Created
- List files.

### Files Modified
- List files.

### Features Implemented
- List completed features.

### Acceptance Criteria
- Passed criteria.
- Failed criteria.
- Pending criteria.

### Testing Results
- Tests performed.
- Results.
- Untested areas.

### Known Issues
- List known problems.

### Documentation Updates
- List updated documents.

### Next Phase
- Identify the next phase without starting it.

After submitting the report, STOP.

Wait for explicit approval from the project owner.

---

# 18. TASK EXECUTION BEHAVIOR

When the project owner provides a new instruction:

1. Understand the requested scope.
2. Check relevant documentation.
3. Identify the affected phase.
4. Inspect existing implementation.
5. Implement only the requested scope.
6. Test the changes.
7. Update documentation when necessary.
8. Report the outcome.

If the instruction explicitly requests work across multiple phases, clarify or provide a phased execution plan before making broad changes.

Do not assume permission to implement unrelated features.

---

# 19. INITIAL PROJECT EXECUTION

When starting this project for the first time:

STEP 1:
Read all official documentation.

STEP 2:
Inspect the repository.

STEP 3:
Validate that required documentation exists.

STEP 4:
Analyze the project requirements and implementation dependencies.

STEP 5:
Create IMPLEMENTATION_STATUS.md if it does not exist.

STEP 6:
Report the initial project assessment.

STEP 7:
Start PHASE 01 only, following docs/IMPLEMENTATION_PLAN.md.

STEP 8:
Complete and test PHASE 01.

STEP 9:
Update implementation status.

STEP 10:
Submit the phase completion report.

STEP 11:
STOP and wait for approval.

---

# 20. NON-NEGOTIABLE PRINCIPLES

These principles must always be followed:

1. Documentation before implementation.
2. Requirements before assumptions.
3. Architecture before shortcuts.
4. Design consistency before arbitrary styling.
5. Functional behavior before decorative UI.
6. Data consistency before visual statistics.
7. Testing before completion claims.
8. Documentation updates after implementation.
9. One phase at a time.
10. Project owner has final authority over scope changes.

---

# FINAL DIRECTIVE

Build the Daily Cashflow Management application as a professional, modern, maintainable, and fully functional frontend prototype.

Use:

- `docs/PRD.md` as the product requirement authority.
- `docs/IMPLEMENTATION_PLAN.md` as the execution roadmap.
- `docs/UI_GUIDELINES.md` as the visual design authority.
- `IMPLEMENTATION_STATUS.md` as the progress tracking record.
- `AGENTS.md` as the mandatory execution rules.

Never bypass these documents.

Never skip implementation phases.

Never automatically proceed to another phase without explicit authorization.

The quality and correctness of the implementation are more important than the speed of code generation.

**END OF AGENTS.md**