# UI GUIDELINES
# DAILY CASHFLOW MANAGEMENT

**Version:** 1.0.0  
**Design Direction:** Modern Fintech SaaS 2026  
**Platform:** Responsive Web Application  
**Technology:** HTML5 + Tailwind CSS 4 Play CDN + Vanilla JavaScript

---

# 1. DESIGN PHILOSOPHY

## 1.1 Design Vision

Build a premium, modern, elegant, and intuitive financial management application inspired by contemporary SaaS and fintech products in 2026.

The application must communicate:

- Trust.
- Clarity.
- Simplicity.
- Professionalism.
- Financial transparency.
- Efficiency.

The interface should look like a professionally designed commercial fintech product, not a generic admin dashboard template.

## 1.2 Design Principles

1. Clarity over decoration.
2. Functionality over visual complexity.
3. Consistency across all pages.
4. Meaningful use of color.
5. Clear visual hierarchy.
6. Responsive by default.
7. Accessibility is mandatory.
8. Every visual element must serve a purpose.

## 1.3 Design Personality

Keywords:

- Modern.
- Minimalist.
- Premium.
- Elegant.
- Clean.
- Soft.
- Professional.
- Data-driven.
- Trustworthy.

Avoid:

- Excessive gradients.
- Excessive glassmorphism.
- Excessive animations.
- Oversized typography.
- Excessive rounded elements.
- Random color combinations.
- Unnecessary decorative illustrations.
- Generic template appearance.

---

# 2. VISUAL DESIGN SYSTEM

## 2.1 Color Palette

Use the following colors as the initial design foundation.

### Primary

- Primary 50: #EEF2FF
- Primary 100: #E0E7FF
- Primary 500: #6366F1
- Primary 600: #4F46E5
- Primary 700: #4338CA

### Semantic Colors

Success:
- Success 50: #ECFDF5
- Success 500: #10B981
- Success 700: #047857

Danger:
- Danger 50: #FFF1F2
- Danger 500: #F43F5E
- Danger 700: #BE123C

Warning:
- Warning 50: #FFFBEB
- Warning 500: #F59E0B
- Warning 700: #B45309

Information:
- Info 50: #EFF6FF
- Info 500: #3B82F6
- Info 700: #1D4ED8

### Neutral Colors

- Slate 50: #F8FAFC
- Slate 100: #F1F5F9
- Slate 200: #E2E8F0
- Slate 300: #CBD5E1
- Slate 500: #64748B
- Slate 600: #475569
- Slate 700: #334155
- Slate 800: #1E293B
- Slate 900: #0F172A

### Color Usage Rules

- Income always uses Success.
- Expense always uses Danger.
- Balance uses Primary or Neutral.
- Warning is reserved for attention-required situations.
- Information uses Info.
- Never use color alone to communicate financial status; include text or icon indicators.

---

# 3. TYPOGRAPHY SYSTEM

## 3.1 Font

Primary font: Inter.

Use a reliable web font source or system fallback.

Fallback:

Inter, ui-sans-serif, system-ui, sans-serif.

## 3.2 Font Scale

- Display: 32px / 2rem.
- H1: 28px / 1.75rem.
- H2: 24px / 1.5rem.
- H3: 20px / 1.25rem.
- H4: 16px / 1rem.
- Body: 14px / 0.875rem.
- Caption: 12px / 0.75rem.

## 3.3 Typography Rules

- Page title must be visually distinct.
- Section titles should be medium or semibold.
- Financial amounts must use tabular numbers.
- Use font weights consistently.
- Avoid using too many font sizes within one component.
- Body text should remain readable on mobile.

---

# 4. LAYOUT SYSTEM

## 4.1 Main Application Layout

Desktop:

- Fixed or sticky sidebar.
- Top application header.
- Main content container.
- Consistent content padding.
- Maximum content width where appropriate.

Tablet:

- Collapsible sidebar.
- Adaptive grid.
- Compact spacing.

Mobile:

- Sidebar becomes drawer navigation.
- Single-column content where appropriate.
- Responsive cards.
- Tables may use horizontal scrolling or card-list transformation.
- Forms use full-width fields.
- Important actions remain accessible.

## 4.2 Spacing Scale

Use a consistent 4px-based spacing system.

- 4px: Minimal spacing.
- 8px: Tight spacing.
- 12px: Compact spacing.
- 16px: Standard spacing.
- 20px: Medium spacing.
- 24px: Section spacing.
- 32px: Large spacing.
- 40px: Extra large spacing.

## 4.3 Container

Recommended:

- Desktop content padding: 24px–32px.
- Tablet content padding: 20px.
- Mobile content padding: 16px.
- Card padding: 20px–24px.
- Card gap: 16px–20px.

Avoid excessive whitespace that reduces information density.

---

# 5. BENTO GRID DESIGN

The dashboard should use a modern bento grid composition.

Recommended hierarchy:

1. Total Balance — primary large card.
2. Total Income — secondary card.
3. Total Expense — secondary card.
4. Net Cashflow — secondary card.
5. Cashflow Trend — large chart section.
6. Expense Distribution — chart card.
7. Recent Transactions — wide table section.

Rules:

- Cards must have consistent alignment.
- Use different card sizes only when justified by information hierarchy.
- Avoid excessive card nesting.
- Do not put every individual statistic into a separate decorative card.
- Ensure the layout adapts gracefully to smaller screens.

---

# 6. COMPONENT DESIGN STANDARDS

## 6.1 Cards

- Background: White in light mode.
- Border: 1px solid Slate 200.
- Radius: 12px–16px.
- Shadow: Subtle.
- Padding: 20px–24px.

Cards should have clear content hierarchy.

## 6.2 Buttons

Primary:
- Primary background.
- White text.
- Clear hover state.

Secondary:
- Neutral background or outline.
- Neutral text.

Danger:
- Danger background or subtle danger treatment.

Ghost:
- Transparent background.
- Minimal visual weight.

Rules:
- Button height should be comfortable.
- Icon and label spacing must be consistent.
- Loading and disabled states must be supported.
- Destructive actions require confirmation.

## 6.3 Forms

- Labels always visible.
- Inputs have consistent heights.
- Use clear placeholder text.
- Show validation messages.
- Required fields must be identifiable.
- Use accessible focus states.
- Group related inputs logically.

## 6.4 Tables

- Clean header.
- Consistent row heights.
- Subtle row separators.
- Right-align financial amounts.
- Left-align descriptions.
- Use semantic badges for transaction types.
- Provide empty state.
- Provide loading state.
- Ensure mobile compatibility.

## 6.5 Modal

- Clear title.
- Logical content grouping.
- Consistent footer actions.
- Accessible close control.
- Close using Escape where appropriate.
- Prevent accidental dismissal during important operations.

## 6.6 Badges

Use badges only for meaningful statuses and categories.

Avoid using badges as decoration.

## 6.7 Toast Notifications

Provide feedback for:

- Successful save.
- Successful update.
- Successful delete.
- Validation errors.
- Failed operations.

Use concise messages.

---

# 7. MICRO-INTERACTIONS

Use subtle interactions to improve perceived quality.

Recommended:

- Hover transitions.
- Button feedback.
- Sidebar transition.
- Modal fade and scale.
- Dropdown transitions.
- Loading indicators.
- Toast entrance and exit.
- Chart tooltips.

Rules:

- Typical transitions: 150ms–250ms.
- Use smooth easing.
- Avoid excessive motion.
- Respect prefers-reduced-motion.
- Do not animate large dashboard elements unnecessarily.

---

# 8. ICONOGRAPHY

Use Lucide Icons consistently.

Rules:

- Use one icon library.
- Standard icon sizes: 16px, 18px, 20px, 24px.
- Use consistent stroke width.
- Do not mix different icon styles.
- Icons must have meaningful purpose.
- Decorative icons should not compete with content.

---

# 9. DATA VISUALIZATION

Use Chart.js.

Recommended chart types:

- Line chart: Cashflow trends.
- Bar chart: Income vs Expense.
- Doughnut chart: Expense distribution.
- Area chart: Financial trend when appropriate.

Rules:

- Charts must use actual application data.
- Use consistent semantic colors.
- Avoid unnecessary chart decoration.
- Provide readable labels.
- Use meaningful tooltips.
- Ensure responsive sizing.
- Include textual summaries when useful.
- Avoid 3D charts.
- Avoid excessive grid lines.

---

# 10. LIGHT & DARK MODE

Support light mode as the initial default.

Dark mode should use semantic design tokens.

Light:
- Background: Slate 50.
- Surface: White.
- Primary text: Slate 900.
- Secondary text: Slate 500.
- Border: Slate 200.

Dark:
- Background: Slate 950.
- Surface: Slate 900.
- Primary text: Slate 100.
- Secondary text: Slate 400.
- Border: Slate 800.

Rules:

- Do not simply invert colors.
- Preserve semantic income and expense colors.
- Maintain contrast.
- Persist theme preference.
- Apply theme consistently across all components.

---

# 11. RESPONSIVE DESIGN

Use mobile-first design.

Suggested breakpoints:

- Small: below 640px.
- Medium: 640px–767px.
- Tablet: 768px–1023px.
- Desktop: 1024px and above.
- Wide desktop: 1280px and above.

Rules:

- No unintended horizontal overflow.
- Cards should stack appropriately.
- Sidebar must become a drawer on mobile.
- Forms must adapt to one column.
- Data tables must remain usable.
- Important actions must not disappear on mobile.

---

# 12. ACCESSIBILITY

Follow practical WCAG 2.2 AA principles.

Requirements:

- Semantic HTML.
- Sufficient color contrast.
- Visible keyboard focus.
- Keyboard-accessible navigation.
- Form labels.
- Accessible modal behavior.
- Meaningful button labels.
- Alt text for meaningful images.
- Do not rely solely on color.

---

# 13. PAGE-SPECIFIC DESIGN REQUIREMENTS

## Dashboard

- Prioritize total balance.
- Use bento grid.
- Show meaningful financial trends.
- Keep important statistics above the fold where practical.
- Make recent transactions easy to scan.

## Transactions

- Prioritize search and filtering.
- Keep financial amounts easy to compare.
- Use clear action controls.
- Provide responsive table behavior.

## Income & Expenses

- Use consistent page structure.
- Highlight financial totals.
- Provide clear date and category filters.
- Use appropriate semantic colors.

## Categories

- Show category identity clearly.
- Avoid excessive decorative icons.
- Provide simple CRUD interactions.

## Accounts

- Highlight account balance.
- Distinguish account types.
- Make account information easy to scan.

## Reports

- Prioritize reporting period.
- Use clear chart hierarchy.
- Make financial summaries prominent.
- Support CSV export.

## Settings

- Group settings logically.
- Keep labels and descriptions concise.
- Use consistent form controls.

---

# 14. UI QUALITY CONTROL

Before completing any page, verify:

- Visual hierarchy is clear.
- Spacing is consistent.
- Typography is readable.
- Color usage is meaningful.
- Components are reusable.
- Responsive behavior works.
- Hover and focus states exist.
- Loading and empty states exist where relevant.
- No decorative element harms usability.
- No unnecessary visual complexity.

Every page must look like part of the same application.

---

# 15. DESIGN IMPLEMENTATION RULES FOR CODEX

Codex MUST:

1. Read this document before creating or modifying UI.
2. Follow the design tokens.
3. Reuse established components.
4. Maintain consistency between pages.
5. Avoid arbitrary styling.
6. Avoid introducing additional CSS frameworks.
7. Use Tailwind utility classes wherever appropriate.
8. Keep custom.css for reusable or exceptional styles.
9. Test responsive behavior.
10. Follow accessibility requirements.

If a page requires a new component, implement it according to the established design system.

Do not introduce a new visual style without updating this document.

---

# 16. FINAL DESIGN OBJECTIVE

The final application must feel like a premium fintech SaaS product designed in 2026.

It should be visually polished without sacrificing functionality, readability, accessibility, or performance.

The result must be consistent across every module, every screen size, and every interaction.

**END OF UI GUIDELINES**