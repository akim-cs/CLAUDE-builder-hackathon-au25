# Grade Calculator

A single-page web application for calculating current grades, required scores, and tracking academic performance. Built with Next.js, React, and Recharts.

## Features

- **Syllabus Parsing**: Automatically extract categories and weights from syllabus text
- **Grade Parsing**: Parse assignment grades from Canvas/Gradescope format
- **Current Grade Calculation**: Real-time calculation of current grade, letter grade, and GPA
- **Target Grade Calculator**: Calculate required scores to achieve a target grade
- **Visualizations**: 
  - Trend line chart showing assignment scores over time
  - Category bar chart showing average performance per category
  - Weight distribution pie chart
- **Automatic Insights**: Rule-based insights about performance trends and category strengths/weaknesses

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Paste Syllabus**: Copy and paste your syllabus text into the first textarea. The app will automatically extract categories and weights (e.g., "Homework: 20%", "Quizzes: 15%"). You can manually edit the weights if needed.

2. **Paste Grades**: Copy and paste your assignment grades. Supported formats:
   - `Assignment Name: 85/100`
   - `Assignment Name 85 100`
   - Tab or pipe-separated tables from Canvas/Gradescope

3. **View Results**: The app will automatically:
   - Calculate your current grade and GPA
   - Show category averages
   - Display visualizations
   - Generate insights about your performance

4. **Set Target Grade**: Use the dropdown to select a target grade and see what score you need on the final exam to achieve it.

## Project Structure

```
├── app/
│   ├── page.tsx          # Main page component
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/
│   ├── Card.tsx          # Reusable card component
│   ├── TrendChart.tsx    # Line chart for score trends
│   ├── CategoryBarChart.tsx  # Bar chart for category averages
│   └── WeightPieChart.tsx    # Pie chart for weight distribution
├── utils/
│   ├── parser.ts         # Syllabus and grade parsing logic
│   ├── calculator.ts     # Grade calculation functions
│   └── insights.ts       # Insight generation logic
└── types/
    └── index.ts          # TypeScript type definitions
```

## Technologies

- **Next.js 14**: React framework
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **Recharts**: Data visualization

## Design Resources

If you're working with a designer to improve the UI:

- **`DESIGN_BRIEF.md`** - Complete design specifications and requirements
- **`FIGMA_COLLABORATION.md`** - Guide for collaborating with Figma (including free version workflow)
- **`FIGMA_COMPONENTS_CHECKLIST.md`** - Checklist of all components needed
- **`.figma-template.md`** - Template message to send to designers

## Notes

- All data is processed client-side (no backend required)
- Parsing may not be perfect for all syllabus formats - manual editing is supported
- The app works entirely in the browser with no data persistence
