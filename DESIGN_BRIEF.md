# Grade Calculator - Design Brief for Figma

## Project Overview
A single-page web application for calculating grades, GPA, and required scores. The current implementation is functional but needs a polished, modern UI design.

## Design Requirements

### Color Palette
- **Primary**: Blue (for main actions, current grade)
- **Secondary**: Green (for GPA, success states)
- **Accent**: Purple (for projected values)
- **Warning**: Yellow/Orange (for insights, warnings)
- **Error**: Red (for low scores)
- **Neutral**: Gray scale for backgrounds, text, borders
- **Support dark mode** with appropriate color variants

### Typography
- **Headings**: Bold, clear hierarchy (H1: 4xl, H2: 2xl, H3: xl)
- **Body**: Readable sans-serif (16px base)
- **Numbers**: Large, bold for grades/GPA (5xl for main displays)
- **Labels**: Smaller, muted (14px, gray)

### Layout Structure

#### Section 1: Input Cards (2-column grid on desktop)
- **Card 1: "Paste Syllabus"**
  - Large textarea (h-48)
  - Parsed categories list below
  - Editable weight inputs inline
  
- **Card 2: "Paste Grades"**
  - Large textarea (h-48)
  - Parsed assignments list below
  - Category dropdowns for recategorization

#### Section 2: Current Grade & GPA Display
- **Large, prominent display**
  - Current Grade: Percentage (5xl) + Letter Grade (2xl)
  - Current GPA: Number (5xl) + "out of 4.0" label
  - Projected GPA: (if applicable) Number (5xl) + target grade label
- **3-column grid** (or 2-column if no projected GPA)
- **Card container** with clear visual hierarchy

#### Section 3: Future Assignments Input
- **Card with textarea** (h-32)
- **List of parsed future assignments** below
- Category dropdowns for each

#### Section 4: Target Grade Calculator
- **Dropdown** for selecting target grade
- **Final exam requirement** display (highlighted box)
- **Required scores table/list**:
  - Assignment name + category
  - Required percentage (color-coded)
  - Required points (smaller text)
  - Clean, scannable layout

#### Section 5: Charts (2-column grid)
- **Trend Chart**: Line chart showing score progression
- **Category Bar Chart**: Bar chart showing category averages
- **Weight Distribution**: Pie chart (full width)

#### Section 6: Insights
- **Card with list of insights**
- **Color-coded by type**:
  - Warning: Yellow background
  - Success: Green background
  - Info: Blue background
- **Icon or indicator** for each type

### Component Specifications

#### Cards
- **Background**: White (light mode) / Dark gray (dark mode)
- **Border**: Subtle shadow or border
- **Padding**: 24px (p-6)
- **Border radius**: 8px (rounded-lg)
- **Spacing**: 24px gap between cards (gap-6)

#### Inputs
- **Textareas**: 
  - Border: 1px solid gray-300
  - Padding: 12px
  - Border radius: 6px
  - Focus state: Blue border
  
- **Number inputs**:
  - Small, inline (w-20)
  - Border: 1px solid gray-300
  - Padding: 4px
  
- **Dropdowns**:
  - Standard select styling
  - Border: 1px solid gray-300
  - Padding: 8px

#### Buttons
- **Primary**: Blue background, white text
- **Hover states**: Slightly darker
- **Focus states**: Outline ring

### Spacing System
- **Section spacing**: 32px (mb-8)
- **Card spacing**: 24px (gap-6)
- **Element spacing**: 16px (gap-4) or 8px (gap-2)
- **Padding**: 16px (p-4) or 24px (p-6)

### Responsive Breakpoints
- **Mobile**: < 768px (single column)
- **Tablet**: 768px - 1024px (2 columns where applicable)
- **Desktop**: > 1024px (full layout)

### Dark Mode Considerations
- **Background**: Dark gray (#0a0a0a or similar)
- **Cards**: Lighter dark gray (#1f1f1f or similar)
- **Text**: Light gray/white
- **Borders**: Darker gray
- **Maintain contrast ratios** for accessibility

## Design Principles
1. **Clarity**: Information should be easy to scan and understand
2. **Hierarchy**: Most important info (current grade/GPA) should be most prominent
3. **Consistency**: Use consistent spacing, colors, and component styles
4. **Accessibility**: Ensure good contrast, readable fonts, clear labels
5. **Modern**: Clean, minimal aesthetic with subtle shadows and rounded corners

## Deliverables Needed
1. **Figma file** with all components and layouts
2. **Component library** (buttons, cards, inputs, etc.)
3. **Color tokens** (light and dark mode)
4. **Typography scale**
5. **Spacing system**
6. **Responsive layouts** for mobile, tablet, desktop

## Notes for Designer
- This is a **single-page application** - no navigation needed
- All interactions happen on one page
- Focus on making the **grade/GPA displays** the hero elements
- Charts can be placeholder boxes (we'll implement with Recharts)
- Consider adding **subtle animations** for state changes
- Make it feel **professional but approachable**

