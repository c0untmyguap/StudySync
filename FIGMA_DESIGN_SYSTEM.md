# StudySync Figma Design System Guide

## Overview
This document maps your current shadcn/ui React components to Figma components for design collaboration while maintaining the visual design and functionality.

---

## Color Palette

### Primary Colors
- **Primary**: `#0066FF` (Blue) - Main actions, highlights
- **Success**: `#10B981` (Green) - Positive feedback, completed tasks
- **Warning**: `#F59E0B` (Amber) - Alerts, attention needed
- **Destructive**: `#EF4444` (Red) - Errors, deletions
- **Muted**: `#6B7280` (Gray) - Disabled, secondary text

### Semantic Colors
- **Background**: `#FFFFFF` (White) or `#F9FAFB` (Light Gray)
- **Foreground**: `#111827` (Dark Gray/Black)
- **Border**: `#E5E7EB` (Light Border)
- **Muted Foreground**: `#6B7280` (Secondary Text)

### Gradients (Used in Dashboard Cards)
- **Blue Gradient**: `from-blue-50 to-blue-100`
- **Green Gradient**: `from-green-50 to-green-100`

---

## Typography

### Font Family
- **Primary**: Inter (or similar sans-serif)
- **Fallback**: System fonts

### Type Scales

#### Headings
- **H1**: 32px, Bold (2xl)
- **H2**: 24px, Bold (xl)
- **H3**: 20px, Semibold (lg)
- **H4**: 18px, Semibold (base)

#### Body Text
- **Body Large**: 16px, Regular (base)
- **Body Medium**: 14px, Regular (sm)
- **Body Small**: 12px, Regular (xs)

#### Special
- **Label**: 14px, Medium (sm) - For form labels
- **Caption**: 12px, Regular (xs) - For descriptions

---

## Component Library

### 1. Button Component
**Variants:**
- Default (Blue background, white text)
- Secondary (Gray background)
- Destructive (Red background)
- Outline (Border only)
- Ghost (No background)
- Link (Text only)

**Sizes:**
- Large: 40px height, 16px padding
- Medium: 36px height, 12px padding (default)
- Small: 32px height, 8px padding

**States:**
- Default
- Hover (darker shade)
- Active
- Disabled (gray, 50% opacity)

---

### 2. Card Component
**Structure:**
- Header (optional, with background color)
- Title (bold, large)
- Description (smaller, gray text)
- Content (main area)
- Footer (optional)

**Variants:**
- Default (white background, light border)
- Elevated (light shadow)
- Success (green border/background tint)
- Warning (amber border/background tint)

**Border Radius:** 8px

---

### 3. Input Component
**Variants:**
- Text Input
- Email Input
- Time Input
- Select/Dropdown

**States:**
- Default (gray border)
- Focus (blue border, shadow)
- Error (red border)
- Disabled (gray background, no interaction)

**Sizing:**
- Height: 36px (standard)
- Padding: 8px 12px
- Border: 1px solid

---

### 4. Progress Bar Component
**Usage:** Course completion tracking

**States:**
- 0-25% (Red)
- 25-50% (Yellow)
- 50-75% (Blue)
- 75-100% (Green)

**Height:** 8px
**Border Radius:** 4px

---

### 5. Badge Component
**Usage:** Status indicators

**Variants:**
- Primary (Blue)
- Success (Green)
- Warning (Amber)
- Destructive (Red)

**Sizing:**
- Padding: 4px 8px
- Border Radius: 4px
- Font Size: 12px

---

### 6. Alert Component
**Variants:**
- Info (Blue)
- Success (Green)
- Warning (Amber)
- Error (Red)

**Structure:**
- Icon (left side)
- Title (bold)
- Description (body text)
- Close button (optional, right)

**Border:** 1px left border (colored)
**Background:** Light tint of color

---

### 7. Dialog/Modal Component
**Structure:**
- Header (title, close button)
- Content (main area)
- Footer (actions - usually Cancel, Submit)

**Backdrop:** Semi-transparent black (60% opacity)
**Border Radius:** 8px
**Max Width:** 500px

---

### 8. Tabs Component
**Usage:** Navigation between sections

**Variants:**
- Active tab (blue underline, bold text)
- Inactive tab (gray text)

**Spacing:** 24px between tabs
**Underline:** 2px blue (active)

---

### 9. Form Components
**Label + Input Pattern:**
- Label (bold, 14px, above input)
- Input field (36px height)
- Help text (optional, 12px gray, below)
- Error message (12px red, below input)

---

## Current Page Components

### 1. Schedule Page
**Layout:**
- Header with "Add Class" button
- Card list of classes
- Class card structure:
  - Course name (bold)
  - Day + Time (secondary)
  - Location (muted)

**Colors:**
- Card backgrounds: White
- Active class: Light blue background

---

### 2. Analytics Page
**Layout:**
- Header
- Statistics cards (3-4 cards in grid)
- Chart section (BarChart from Recharts)

**Card Types:**
- Stat card (icon + number + label)
- Chart card (full width)

---

### 3. Progress Page
**Layout:**
- Header
- Weekly hours summary card (blue gradient)
- Course completion section (progress bars)
- Study plan section (grid layout)
- Recommendations section (alert-style cards)

**Recommendation Cards:**
- Critical: Red border-left, red icon
- High: Amber border-left, alert icon
- Medium: Blue border-left, check icon
- Low: Green border-left, check icon

---

### 4. Sidebar/Navigation
**Width:** 256px (collapsed) / 320px (expanded)
**Components:**
- Logo/App name
- Nav links (with icons)
- Active state: bold, blue accent
- Hover state: light gray background

---

## Icons (from lucide-react)

### Current Usage
- `Calendar` - Schedule/date
- `Plus` - Add actions
- `Menu` - Navigation toggle
- `TrendingUp` - Progress/analytics
- `Award` - Achievements
- `AlertCircle` - Warnings
- `CheckCircle` - Success
- `Lightbulb` - Recommendations
- `BarChart3` - Analytics
- `Clock` - Time tracking
- `BookOpen` - Study/courses

**Icon Sizing:**
- Small icon: 16px
- Medium icon: 20px
- Large icon: 24px
- Hero icon: 32px+

---

## Spacing System

### Consistent Spacing Scale (Tailwind)
- xs: 4px
- sm: 8px
- md: 12px
- lg: 16px
- xl: 24px
- 2xl: 32px

### Component Padding
- Card: 24px
- Container: 32px
- Input: 8px 12px
- Button: 8px 16px

---

## Shadow System

### Elevation Levels
- None: No shadow
- sm: `shadow = 0 1px 2px rgba(0, 0, 0, 0.05)`
- md: `shadow = 0 4px 6px rgba(0, 0, 0, 0.1)` (cards)
- lg: `shadow = 0 10px 15px rgba(0, 0, 0, 0.15)` (modals)

---

## Animation Guidelines

### Transitions
- Hover states: 200ms ease-in-out
- Fade in/out: 300ms ease-in-out
- Slide transitions: 300ms ease-in-out

### Micro-interactions
- Button click: 100ms transform scale
- Loading spinner: Continuous 1s rotation
- Toast notification: Fade in 300ms, auto-dismiss after 3s

---

## Figma Setup Instructions

### Step 1: Create Design Tokens
1. Open Figma
2. Create a new file: "StudySync Design System"
3. Create these token pages:
   - Colors
   - Typography
   - Spacing
   - Shadows
   - Corners (border radius)

### Step 2: Build Components
1. Create component folder for each category:
   - Buttons
   - Forms
   - Cards
   - Alerts
   - Navigation
   - Layout

2. For each component:
   - Create main component
   - Add variants (size, state, color)
   - Document usage in description

### Step 3: Create Pages
1. Create page per StudySync page:
   - Schedule
   - Analytics
   - Progress
   - Settings

2. Use component instances from library
3. Add annotations for developers

### Step 4: Team Collaboration
1. Share Figma file with team
2. Enable comments for feedback
3. Use component updates for consistency

---

## Developer Handoff Process

### When Design Changes:
1. Update component in Figma
2. Document changes in description
3. Notify developers in comments
4. Developers update shadcn/ui component if needed

### When Code Changes:
1. Developers update Figma component to match
2. No code-generation needed (manual sync)
3. Keep single source of truth: **Code is primary**

---

## Current Component Implementations

| Figma Component | React Implementation | Location |
|---|---|---|
| Button | `<Button>` | `@/components/ui/button` |
| Card | `<Card>` | `@/components/ui/card` |
| Input | `<Input>` | `@/components/ui/input` |
| Progress | `<Progress>` | `@/components/ui/progress` |
| Badge | `<Badge>` | `@/components/ui/badge` |
| Alert | `<Alert>` | `@/components/ui/alert` |
| Dialog | `<Dialog>` | `@/components/ui/dialog` |
| Tabs | `<Tabs>` | `@/components/ui/tabs` |

---

## Resources

- **Tailwind Config**: `studysync-dashboard-main/tailwind.config.ts`
- **shadcn/ui Components**: `studysync-dashboard-main/src/components/ui/`
- **Lovable Design**: https://lovable.dev/projects/6225c54d-2b19-4fab-bd7b-4c8fc2a5cc61

---

## Notes

- Keep Figma as the **design reference** for consistency
- Code repository is the **source of truth** for implementation
- No Figma-to-code auto-generation; manual sync is cleaner for this project
- Use shared design tokens across both Figma and CSS
- Regular sync meetings to ensure alignment

