import { Category, Assignment, GradeData } from '@/types';

/**
 * Parse syllabus text to extract categories and weights
 */
export function parseSyllabus(text: string): Category[] {
  const categories: Category[] = [];
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);

  // Common patterns for grade breakdown
  const patterns = [
    // "Homework: 20%" or "Homework 20%"
    /([A-Za-z\s]+)[:\s]+(\d+(?:\.\d+)?)\s*%/i,
    // "20% Homework"
    /(\d+(?:\.\d+)?)\s*%\s+([A-Za-z\s]+)/i,
    // "Homework = 20%" or "Homework=20%"
    /([A-Za-z\s]+)\s*=\s*(\d+(?:\.\d+)?)\s*%/i,
    // "Homework (20%)" or "Homework(20%)"
    /([A-Za-z\s]+)\s*\((\d+(?:\.\d+)?)\s*%\)/i,
    // "20% - Homework" or "20%-Homework"
    /(\d+(?:\.\d+)?)\s*%\s*[-–]\s*([A-Za-z\s]+)/i,
  ];

  for (const line of lines) {
    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        let name: string;
        let weight: number;

        if (pattern === patterns[1] || pattern === patterns[4]) {
          // "20% Homework" or "20% - Homework" format
          weight = parseFloat(match[1]);
          name = match[2].trim();
        } else if (pattern === patterns[3]) {
          // "Homework (20%)" format
          name = match[1].trim();
          weight = parseFloat(match[2]);
        } else {
          // "Homework: 20%" or "Homework = 20%" format
          name = match[1].trim();
          weight = parseFloat(match[2]);
        }

        // Clean up category name
        name = name.replace(/[:\-=]/g, '').trim();
        
        // Skip if weight is 0 or name is too short
        if (weight > 0 && weight <= 100 && name.length > 1) {
          // Check if category already exists
          const existing = categories.find(c => c.name.toLowerCase() === name.toLowerCase());
          if (!existing) {
            categories.push({ name, weight });
          }
        }
      }
    }
  }

  // If no categories found, try to find common keywords
  if (categories.length === 0) {
    const commonCategories = [
      { keywords: ['homework', 'hw', 'assignment'], name: 'Homework' },
      { keywords: ['quiz', 'quizzes'], name: 'Quizzes' },
      { keywords: ['exam', 'midterm', 'final'], name: 'Exams' },
      { keywords: ['project', 'projects'], name: 'Projects' },
      { keywords: ['lab', 'labs'], name: 'Labs' },
      { keywords: ['lecture', 'lectures'], name: 'Lectures' },
      { keywords: ['participation', 'attendance'], name: 'Participation' },
    ];

    for (const { keywords, name } of commonCategories) {
      const found = lines.some(line => 
        keywords.some(keyword => line.toLowerCase().includes(keyword))
      );
      if (found) {
        categories.push({ name, weight: 0 }); // User will need to set weights
      }
    }
  }

  return categories;
}

/**
 * Extract date from assignment name or text
 */
function extractDate(text: string): string | undefined {
  // Common date patterns
  const datePatterns = [
    // MM/DD/YYYY or MM/DD/YY
    /\b(\d{1,2})\/(\d{1,2})\/(\d{2,4})\b/,
    // Month DD, YYYY or Month DD
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})(?:,\s*(\d{4}))?\b/i,
    // Month DD at HH:MM (Gradescope format: "Dec 05 at 11:59PM" or "Nov 24 at 12:00PM")
    // Also handle concatenated dates like "Sep 29 at 3:30PMOct 01 at 2:30PM"
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})\s+at\s+\d{1,2}:\d{2}(?:AM|PM)?/i,
    // YYYY-MM-DD
    /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/,
    // DD-MM-YYYY
    /\b(\d{1,2})-(\d{1,2})-(\d{4})\b/,
  ];

  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      try {
        let dateStr: string;
        if (pattern === datePatterns[0]) {
          // MM/DD/YYYY or MM/DD/YY
          const month = match[1].padStart(2, '0');
          const day = match[2].padStart(2, '0');
          const year = match[3].length === 2 ? `20${match[3]}` : match[3];
          dateStr = `${year}-${month}-${day}`;
        } else if (pattern === datePatterns[1] || pattern === datePatterns[2]) {
          // Month DD, YYYY or Month DD at HH:MM (Gradescope format)
          const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
          
          // For pattern 2 (Gradescope format with "at"), check for multiple dates
          // This handles concatenated dates like "Sep 29 at 3:30PMOct 01 at 2:30PM"
          if (pattern === datePatterns[2]) {
            const datePattern = /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})\s+at\s+\d{1,2}:\d{2}(?:AM|PM)?/gi;
            const allMatches = Array.from(text.matchAll(datePattern));
            if (allMatches.length > 1) {
              // Use the last match (usually the due date)
              const lastMatch = allMatches[allMatches.length - 1];
              const month = (monthNames.indexOf(lastMatch[1].toLowerCase().substring(0, 3)) + 1).toString().padStart(2, '0');
              const day = lastMatch[2].padStart(2, '0');
              const year = new Date().getFullYear().toString();
              dateStr = `${year}-${month}-${day}`;
            } else {
              // Single date match
              const month = (monthNames.indexOf(match[1].toLowerCase().substring(0, 3)) + 1).toString().padStart(2, '0');
              const day = match[2].padStart(2, '0');
              const year = match[3] || new Date().getFullYear().toString();
              dateStr = `${year}-${month}-${day}`;
            }
          } else {
            // Pattern 1: Month DD, YYYY
            const month = (monthNames.indexOf(match[1].toLowerCase().substring(0, 3)) + 1).toString().padStart(2, '0');
            const day = match[2].padStart(2, '0');
            const year = match[3] || new Date().getFullYear().toString();
            dateStr = `${year}-${month}-${day}`;
          }
        } else if (pattern === datePatterns[3]) {
          // YYYY-MM-DD
          dateStr = match[0];
        } else if (pattern === datePatterns[4]) {
          // DD-MM-YYYY
          dateStr = `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
        } else {
          continue; // Skip if pattern doesn't match expected format
        }
        
        // Validate date
        const date = new Date(dateStr);
        if (!isNaN(date.getTime())) {
          return dateStr;
        }
      } catch (e) {
        // Invalid date, continue
      }
    }
  }

  // Try to extract week number or assignment number as a proxy for ordering
  const weekMatch = text.match(/\b(week|w)\s*(\d+)\b/i);
  if (weekMatch) {
    const weekNum = parseInt(weekMatch[2]);
    // Estimate date based on week (assuming 10-week quarter starting in September)
    const quarterStart = new Date(new Date().getFullYear(), 8, 1); // September 1
    const estimatedDate = new Date(quarterStart);
    estimatedDate.setDate(estimatedDate.getDate() + (weekNum - 1) * 7);
    return estimatedDate.toISOString().split('T')[0];
  }

  // Try to extract assignment number (HW1, Project 2, Quiz 3, etc.) for ordering
  const assignmentNumMatch = text.match(/\b(hw|homework|project|quiz|lab|assignment|hw#|p#|q#|lec|lecture)\s*#?\s*(\d+)\b/i);
  if (assignmentNumMatch) {
    const assignNum = parseInt(assignmentNumMatch[2]);
    // Estimate date based on assignment number (assuming assignments are weekly)
    const quarterStart = new Date(new Date().getFullYear(), 8, 1); // September 1
    const estimatedDate = new Date(quarterStart);
    estimatedDate.setDate(estimatedDate.getDate() + (assignNum - 1) * 7);
    return estimatedDate.toISOString().split('T')[0];
  }

  return undefined;
}

/**
 * Parse grade data from Canvas/Gradescope format
 */
export function parseGrades(text: string, categories: Category[]): Assignment[] {
  const assignments: Assignment[] = [];
  const lines = text.split('\n').filter(line => line.trim().length > 0);

  // Skip header lines (common table headers)
  const headerKeywords = ['name', 'status', 'released', 'due', 'score', 'grade', 'assignment', 'assignments list'];
  const dataLines = lines.filter(line => {
    const lower = line.toLowerCase();
    // Filter out obvious headers
    if (lower.match(/^(name|status|released|due|score|assignments list)/i)) {
      return false;
    }
    return !headerKeywords.some(keyword => lower.includes(keyword) && lower.split(/\s+/).length < 5);
  });

  // Group lines into logical entries (assignments may span multiple lines)
  const entries: string[][] = [];
  let currentEntry: string[] = [];

  for (const line of dataLines) {
    const lower = line.toLowerCase();
    // If line starts with a time duration or status keyword, it's part of current entry
    if (lower.match(/^\d+\s+(week|day|hour|minute|weeks|days|hours|minutes)/) ||
        lower.match(/^(submitted|no submission|late|accepting)/i) ||
        lower.match(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i)) {
      if (currentEntry.length > 0) {
        currentEntry.push(line);
      }
    } else {
      // This is likely a new assignment name
      if (currentEntry.length > 0) {
        entries.push(currentEntry);
      }
      currentEntry = [line];
    }
  }
  if (currentEntry.length > 0) {
    entries.push(currentEntry);
  }

  // Parse grouped entries
  for (const entry of entries) {
    const fullEntry = entry.join(' ');
    const nameCandidate = entry[0]; // First line is usually the assignment name

    // Check if entry contains "No Submission"
    const hasNoSubmission = fullEntry.toLowerCase().includes('no submission');

    // Extract score if it exists
    const scoreMatch = fullEntry.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
    const pointsEarned = scoreMatch ? parseFloat(scoreMatch[1]) : null;
    const pointsPossible = scoreMatch ? parseFloat(scoreMatch[2]) : null;

    // Handle "No Submission" as 0 points
    if (hasNoSubmission && !scoreMatch) {
      let name = nameCandidate.replace(/no submission/gi, '').trim();

      // Clean up the name
      name = name.replace(/^\s*[-•]\s*/, '').trim();

      // Skip if name is empty or too short
      if (name && name.length > 2 && !name.toLowerCase().match(/^(status|submitted|accepting|late)/i)) {
        const category = categorizeAssignment(name, categories);
        const date = extractDate(fullEntry);

        assignments.push({
          name,
          category,
          pointsEarned: 0,
          pointsPossible: 1,
          date,
        });
      }
      continue;
    }

    // Handle entries with scores
    if (scoreMatch && pointsPossible && pointsPossible > 0) {
      let name = nameCandidate;

      // Clean up the name - remove "No Submission" or "Submitted" status
      name = name.replace(/\s*(no submission|submitted)/gi, '').trim();

      // Skip if name looks like a status or is too short
      if (name && name.length > 2 && !name.toLowerCase().match(/^(status|released|due|score)/i)) {
        const category = categorizeAssignment(name, categories);
        const date = extractDate(fullEntry);

        assignments.push({
          name,
          category,
          pointsEarned: pointsEarned!,
          pointsPossible,
          date,
        });
      }
    }
  }

  return assignments;
}

/**
 * Auto-categorize assignment based on name keywords
 */
function categorizeAssignment(name: string, categories: Category[]): string {
  const lowerName = name.toLowerCase();

  // Keyword mapping - order matters (more specific first)
  const keywordMap: { [key: string]: string[] } = {
    'exams': ['final exam', 'midterm exam', 'exam', 'midterm', 'final', 'test'],
    'projects': ['project', 'proj', 'p#', 'p ', 'pacman'], // Pacman assignments are projects
    'homework': ['homework', 'hw', 'assignment', 'hw#', 'hw ', 'assn', 'homeworks'],
    'quizzes': ['quiz', 'q#', 'q ', 'quizzes'],
    'labs': ['lab', 'laboratory', 'labs'],
    'lectures': ['lecture', 'lec', 'lect', 'lectures', 'lecture '],
    'practice and discussion': ['practice', 'discussion', 'practice and discussion'],
    'participation': ['participation', 'attendance', 'partic'],
  };

  // PRIORITY: Check for lecture/practice patterns FIRST
  // Lectures are typically the 1/1 scores that appear frequently
  if (lowerName.match(/^lecture\s+\d+/i) || lowerName.match(/lecture/i)) {
    // Try to find "Lectures" or "Practice and Discussion" category
    const lectureCategory = categories.find(c => {
      const catLower = c.name.toLowerCase();
      return catLower.includes('lecture');
    });
    if (lectureCategory) return lectureCategory.name;

    const practiceCategory = categories.find(c => {
      const catLower = c.name.toLowerCase();
      return catLower.includes('practice') || catLower.includes('discussion');
    });
    if (practiceCategory) return practiceCategory.name;
  }

  // Check for exact keyword matches in order of priority
  for (const [categoryKey, keywords] of Object.entries(keywordMap)) {
    if (keywords.some(keyword => lowerName.includes(keyword))) {
      // Find matching category in the syllabus
      const matchingCategory = categories.find(c => {
        const catLower = c.name.toLowerCase();
        const catSingular = catLower.replace(/s$/, '');
        const keySingular = categoryKey.replace(/s$/, '');

        return catLower.includes(categoryKey) ||
               categoryKey.includes(catLower) ||
               catSingular === keySingular ||
               categoryKey.includes(catSingular) ||
               catLower.includes(keySingular) ||
               keywords.some(kw => catLower.includes(kw) || kw.includes(catLower));
      });

      if (matchingCategory) {
        return matchingCategory.name;
      }
    }
  }

  // Fallback: fuzzy matching with category names
  for (const category of categories) {
    const catLower = category.name.toLowerCase();
    const catWords = catLower.split(/\s+/);
    if (catWords.some(word => word.length > 3 && lowerName.includes(word))) {
      return category.name;
    }
  }

  // Default to first category or "Other"
  return categories.length > 0 ? categories[0].name : 'Other';
}

