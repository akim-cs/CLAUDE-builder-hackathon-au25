# Working with Figma Free Version - Collaboration Guide

## Figma Free Version Capabilities

The free version of Figma supports:
- ✅ Creating and editing designs
- ✅ Sharing files via links
- ✅ Viewing and commenting
- ✅ Exporting assets
- ✅ Basic collaboration (up to 3 editors per file)
- ✅ Figma Community access

## Collaboration Workflow

### Option 1: Share a Figma File Link (Recommended)

1. **Designer creates a Figma file**
   - Designer works in their own Figma account (free)
   - Creates the design based on `DESIGN_BRIEF.md`

2. **Share the file**
   - Designer clicks "Share" button in Figma
   - Sets permissions to "Anyone with the link can view" or "Can view"
   - Sends you the link

3. **You can:**
   - View the design in browser (no account needed for viewing)
   - Leave comments and feedback
   - Export assets if needed
   - Copy CSS/styling values

4. **Designer can:**
   - Make updates based on feedback
   - Export assets (SVG, PNG, etc.)
   - Share design tokens (colors, spacing, etc.)

### Option 2: Use Figma Community

1. **Designer publishes to Community** (optional)
   - Makes design publicly available
   - You can view and fork it

2. **You access via link**
   - No account needed to view
   - Can leave comments if you have an account

### Option 3: Export and Share

1. **Designer exports design specs**
   - Screenshots of each section
   - Style guide (colors, fonts, spacing)
   - Component specifications

2. **Share via:**
   - Google Drive / Dropbox
   - GitHub (commit images/specs)
   - Email attachments

## What to Share with Your Designer

1. **Design Brief** (`DESIGN_BRIEF.md`) - Already created
2. **Current Implementation** - They can view the live app or screenshots
3. **Component List** - See `FIGMA_COMPONENTS_CHECKLIST.md`
4. **Technical Constraints**:
   - Using Tailwind CSS
   - Need dark mode support
   - Responsive design required
   - Charts will be implemented with Recharts (placeholder boxes are fine)

## Getting Design Specs from Figma

### If you have a Figma account:
1. Open the shared file
2. Select elements to see:
   - Colors (hex codes)
   - Typography (font, size, weight)
   - Spacing (padding, margins)
   - Border radius, shadows, etc.

### If you don't have a Figma account:
1. Ask designer to export:
   - **Style guide** (colors, typography)
   - **Spacing tokens** (4px, 8px, 16px, 24px, etc.)
   - **Component specs** (dimensions, styles)
   - **Screenshots** with annotations

2. Use browser DevTools:
   - View the Figma file in browser
   - Inspect elements (right-click → Inspect)
   - Copy CSS values

## Recommended Figma File Structure

```
Grade Calculator Design
├── 🎨 Design Tokens
│   ├── Colors (Light & Dark)
│   ├── Typography
│   ├── Spacing
│   └── Shadows/Borders
├── 📦 Components
│   ├── Card
│   ├── Button
│   ├── Input
│   ├── Textarea
│   ├── Dropdown
│   └── Badge/Insight
├── 📱 Pages
│   ├── Desktop Layout
│   ├── Tablet Layout
│   └── Mobile Layout
└── 🎯 Sections
    ├── Input Section
    ├── Grade Display
    ├── Future Assignments
    ├── Target Calculator
    ├── Charts
    └── Insights
```

## Communication Tips

1. **Use Figma Comments**:
   - Click on elements to leave feedback
   - Tag designer with @username
   - Resolve comments when addressed

2. **Be Specific**:
   - "Make the GPA number larger" → "Increase GPA font size to 64px"
   - "This color is off" → "Change primary blue to #3b82f6"

3. **Share Context**:
   - Link to specific sections
   - Reference design brief sections
   - Show examples of what you like

4. **Iterate in Batches**:
   - Review complete sections at once
   - Don't request changes one-by-one
   - Use version history if needed

## Alternative Tools (If Figma Doesn't Work)

- **Penpot** (Free, open-source, Figma-like)
- **Adobe XD** (Free tier available)
- **Sketch** (Mac only, paid)
- **Framer** (Free tier available)
- **Design in Code** (Tailwind UI, shadcn/ui components)

## Quick Start for Designer

1. Read `DESIGN_BRIEF.md`
2. Review current app at `http://localhost:3000` (if running)
3. Create new Figma file
4. Set up design tokens (colors, typography, spacing)
5. Design components first, then layouts
6. Share file link for feedback
7. Iterate based on comments
8. Export final assets/specs

## Questions to Ask Your Designer

- What's the best way to share the file? (Link, export, etc.)
- Can you export a style guide with all colors/spacing?
- Will you create both light and dark mode variants?
- Can you provide component specifications (dimensions, styles)?
- How should we handle responsive breakpoints?

