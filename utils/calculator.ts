import { Category, Assignment, CategoryAverage, TrendDataPoint, RequiredScore, LetterGrade } from '@/types';

/**
 * Convert percentage to letter grade
 */
export function percentageToLetterGrade(percentage: number): LetterGrade {
  if (percentage >= 97) return 'A+';
  if (percentage >= 93) return 'A';
  if (percentage >= 90) return 'A-';
  if (percentage >= 87) return 'B+';
  if (percentage >= 83) return 'B';
  if (percentage >= 80) return 'B-';
  if (percentage >= 77) return 'C+';
  if (percentage >= 73) return 'C';
  if (percentage >= 70) return 'C-';
  if (percentage >= 67) return 'D+';
  if (percentage >= 63) return 'D';
  if (percentage >= 60) return 'D-';
  return 'F';
}

/**
 * Convert letter grade to GPA (4.0 scale)
 */
export function letterGradeToGPA(letterGrade: LetterGrade): number {
  const gpaMap: { [key in LetterGrade]: number } = {
    'A+': 4.0,
    'A': 4.0,
    'A-': 3.7,
    'B+': 3.3,
    'B': 3.0,
    'B-': 2.7,
    'C+': 2.3,
    'C': 2.0,
    'C-': 1.7,
    'D+': 1.3,
    'D': 1.0,
    'D-': 0.7,
    'F': 0.0,
  };
  return gpaMap[letterGrade];
}

/**
 * Calculate current grade based on completed assignments
 */
export function computeCurrentGrade(
  categories: Category[],
  assignments: Assignment[]
): { percentage: number; letterGrade: LetterGrade; gpa: number } {
  const categoryAverages = computeCategoryAverages(categories, assignments);
  
  let totalWeightedScore = 0;
  let totalWeight = 0;

  for (const avg of categoryAverages) {
    if (avg.completed > 0) {
      totalWeightedScore += (avg.average / 100) * avg.weight;
      totalWeight += avg.weight;
    }
  }

  // Normalize by total weight of completed categories
  const percentage = totalWeight > 0 ? (totalWeightedScore / totalWeight) * 100 : 0;
  const letterGrade = percentageToLetterGrade(percentage);
  const gpa = letterGradeToGPA(letterGrade);

  return { percentage, letterGrade, gpa };
}

/**
 * Calculate average percentage for each category
 */
export function computeCategoryAverages(
  categories: Category[],
  assignments: Assignment[]
): CategoryAverage[] {
  return categories.map(category => {
    const categoryAssignments = assignments.filter(a => a.category === category.name);
    
    if (categoryAssignments.length === 0) {
      return {
        category: category.name,
        average: 0,
        weight: category.weight,
        completed: 0,
        total: 0,
      };
    }

    const totalEarned = categoryAssignments.reduce((sum, a) => sum + a.pointsEarned, 0);
    const totalPossible = categoryAssignments.reduce((sum, a) => sum + a.pointsPossible, 0);
    const average = totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0;

    return {
      category: category.name,
      average,
      weight: category.weight,
      completed: categoryAssignments.length,
      total: categoryAssignments.length, // For now, assume all assignments are known
    };
  });
}

/**
 * Calculate required scores for future assignments to maintain current grade
 */
export function computeRequiredScores(
  categories: Category[],
  assignments: Assignment[],
  futureAssignments: Assignment[]
): RequiredScore[] {
  const currentGrade = computeCurrentGrade(categories, assignments);
  const requiredScores: RequiredScore[] = [];

  for (const futureAssignment of futureAssignments) {
    const category = categories.find(c => c.name === futureAssignment.category);
    if (!category) continue;

    // Calculate what score is needed to maintain current grade
    const categoryAssignments = assignments.filter(a => a.category === category.name);
    const currentCategoryAvg = computeCategoryAverages(categories, assignments)
      .find(avg => avg.category === category.name);
    
    if (!currentCategoryAvg || currentCategoryAvg.completed === 0) {
      // If no assignments in this category yet, need to maintain target
      requiredScores.push({
        assignmentName: futureAssignment.name,
        category: category.name,
        requiredScore: currentGrade.percentage,
        pointsPossible: futureAssignment.pointsPossible,
      });
    } else {
      // Calculate required score to maintain current category average
      const totalEarned = categoryAssignments.reduce((sum, a) => sum + a.pointsEarned, 0);
      const totalPossible = categoryAssignments.reduce((sum, a) => sum + a.pointsPossible, 0);
      const currentAvg = totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0;
      
      requiredScores.push({
        assignmentName: futureAssignment.name,
        category: category.name,
        requiredScore: currentAvg, // Maintain current category average
        pointsPossible: futureAssignment.pointsPossible,
      });
    }
  }

  return requiredScores;
}

/**
 * Calculate required final exam score to reach target grade
 */
export function computeFinalExamRequirement(
  categories: Category[],
  assignments: Assignment[],
  targetGrade: LetterGrade
): { requiredScore: number; pointsPossible: number } | null {
  // Find final exam category
  const finalCategory = categories.find(c => 
    c.name.toLowerCase().includes('final') || 
    c.name.toLowerCase().includes('exam')
  );

  if (!finalCategory) {
    return null;
  }

  const targetPercentage = letterGradeToPercentage(targetGrade);
  const currentGrade = computeCurrentGrade(categories, assignments);
  
  // Calculate what we need from the final
  // Current weighted score (excluding final)
  const nonFinalCategories = categories.filter(c => c.name !== finalCategory.name);
  const nonFinalAssignments = assignments.filter(a => a.category !== finalCategory.name);
  
  const nonFinalGrade = computeCurrentGrade(nonFinalCategories, nonFinalAssignments);
  const nonFinalWeight = nonFinalCategories.reduce((sum, c) => sum + c.weight, 0);
  const finalWeight = finalCategory.weight;

  // Target = (nonFinalScore * nonFinalWeight + finalScore * finalWeight) / 100
  // finalScore = (Target * 100 - nonFinalScore * nonFinalWeight) / finalWeight
  const requiredFinalPercentage = 
    (targetPercentage * 100 - nonFinalGrade.percentage * nonFinalWeight) / finalWeight;

  // Find final exam assignment to get points possible
  const finalAssignments = assignments.filter(a => a.category === finalCategory.name);
  const pointsPossible = finalAssignments.length > 0 
    ? finalAssignments[0].pointsPossible 
    : 100; // Default

  return {
    requiredScore: Math.max(0, Math.min(100, requiredFinalPercentage)),
    pointsPossible,
  };
}

/**
 * Convert letter grade to percentage (midpoint)
 */
function letterGradeToPercentage(letterGrade: LetterGrade): number {
  const percentageMap: { [key in LetterGrade]: number } = {
    'A+': 97.5,
    'A': 95,
    'A-': 91.5,
    'B+': 88.5,
    'B': 85,
    'B-': 81.5,
    'C+': 78.5,
    'C': 75,
    'C-': 71.5,
    'D+': 68.5,
    'D': 65,
    'D-': 61.5,
    'F': 50,
  };
  return percentageMap[letterGrade];
}

/**
 * Generate trend data for assignments over time, grouped by category
 */
export function computeTrendData(assignments: Assignment[]): TrendDataPoint[] {
  if (assignments.length === 0) return [];
  
  // Group assignments by category
  const categoryGroups = new Map<string, Assignment[]>();
  for (const assignment of assignments) {
    if (!categoryGroups.has(assignment.category)) {
      categoryGroups.set(assignment.category, []);
    }
    categoryGroups.get(assignment.category)!.push(assignment);
  }

  // Create trend data points with category information
  const trendData: TrendDataPoint[] = [];
  
  for (const [category, categoryAssignments] of categoryGroups.entries()) {
    // Sort assignments by date or name
    const sorted = [...categoryAssignments].sort((a, b) => {
      if (a.date && b.date) {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      }
      if (a.date) return -1;
      if (b.date) return 1;
      return a.name.localeCompare(b.name);
    });

    // Create data points for this category
    for (const assignment of sorted) {
      trendData.push({
        name: assignment.name,
        score: (assignment.pointsEarned / assignment.pointsPossible) * 100,
        date: assignment.date,
        category: category,
      });
    }
  }

  // Sort all data points by date or name
  return trendData.sort((a, b) => {
    if (a.date && b.date) {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    }
    if (a.date) return -1;
    if (b.date) return 1;
    return a.name.localeCompare(b.name);
  });
}

