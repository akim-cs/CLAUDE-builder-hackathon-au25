'use client';

import { useState, useMemo, useEffect } from 'react';
import Card from '@/components/Card';
import TrendChart from '@/components/TrendChart';
import CategoryBarChart from '@/components/CategoryBarChart';
import WeightPieChart from '@/components/WeightPieChart';
import { parseSyllabus, parseGrades } from '@/utils/parser';
import {
  computeCurrentGrade,
  computeCategoryAverages,
  computeRequiredScores,
  computeFinalExamRequirement,
  computeTrendData,
} from '@/utils/calculator';
import { generateInsights } from '@/utils/insights';
import { Category, Assignment, LetterGrade, Insight } from '@/types';

const LETTER_GRADES: LetterGrade[] = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F'];

// Demo data for presentation
const DEMO_SYLLABUS = `Homework: 25%
Projects: 35%
Quizzes: 15%
Exams: 25%`;

const DEMO_GRADES = `Homework 1: 92/100
Homework 2: 88/100
Homework 3: 95/100
Project 1: 34/35
Project 2: 32/35
Quiz 1: 14/15
Quiz 2: 13/15
Midterm: 92/100`;

export default function Home() {
  const [syllabusText, setSyllabusText] = useState('');
  const [gradesText, setGradesText] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [targetGrade, setTargetGrade] = useState<LetterGrade>('A');

  // Load demo data on mount
  useEffect(() => {
    const demoCategories = parseSyllabus(DEMO_SYLLABUS);
    setCategories(demoCategories);
    setSyllabusText(DEMO_SYLLABUS);

    const demoAssignments = parseGrades(DEMO_GRADES, demoCategories);
    setAssignments(demoAssignments);
    setGradesText(DEMO_GRADES);
  }, []);

  // Parse syllabus when text changes
  const handleSyllabusChange = (text: string) => {
    setSyllabusText(text);
    if (text.trim()) {
      const parsed = parseSyllabus(text);
      setCategories(parsed);
    } else {
      setCategories([]);
    }
  };

  // Parse grades when text changes
  const handleGradesChange = (text: string) => {
    setGradesText(text);
    if (text.trim()) {
      // Parse even if categories are empty - will use default categorization
      const parsed = parseGrades(text, categories.length > 0 ? categories : []);
      setAssignments(parsed);
    } else {
      setAssignments([]);
    }
  };

  // Update category weight
  const updateCategoryWeight = (categoryName: string, weight: number) => {
    setCategories(cats =>
      cats.map(cat =>
        cat.name === categoryName ? { ...cat, weight } : cat
      )
    );
  };

  // Update assignment category
  const updateAssignmentCategory = (assignmentName: string, category: string) => {
    setAssignments(assigns =>
      assigns.map(a =>
        a.name === assignmentName ? { ...a, category } : a
      )
    );
  };

  // Computed values
  const currentGrade = useMemo(() => {
    if (categories.length === 0) {
      return null;
    }
    // Only need assignments if we have categories
    if (assignments.length === 0) {
      return null;
    }
    return computeCurrentGrade(categories, assignments);
  }, [categories, assignments]);

  const categoryAverages = useMemo(() => {
    if (categories.length === 0) return [];
    return computeCategoryAverages(categories, assignments);
  }, [categories, assignments]);

  const trendData = useMemo(() => {
    return computeTrendData(assignments);
  }, [assignments]);

  const insights = useMemo(() => {
    // Always generate insights - the function handles empty cases
    return generateInsights(categoryAverages, trendData);
  }, [categoryAverages, trendData]);

  const finalExamRequirement = useMemo(() => {
    if (categories.length === 0 || assignments.length === 0) return null;
    return computeFinalExamRequirement(categories, assignments, targetGrade);
  }, [categories, assignments, targetGrade]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border sticky top-0 z-10 backdrop-blur-sm bg-background/95">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-primary">
              <svg
                className="w-5 h-5 text-primary-foreground"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              GradePilot
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Section 1: Inputs */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card title="Paste Syllabus">
            <textarea
              className="w-full h-48 px-4 py-3 rounded-md border-2 border-border bg-transparent text-foreground placeholder-muted-foreground resize-none focus:outline-none focus:ring-0 focus:border-primary transition-colors"
              placeholder="Paste your syllabus here...&#10;&#10;Example:&#10;Homework: 20%&#10;Quizzes: 15%&#10;Midterm: 25%&#10;Final: 40%"
              value={syllabusText}
              onChange={(e) => handleSyllabusChange(e.target.value)}
            />
            {categories.length > 0 && (
              <div className="mt-6">
                <p className="text-sm font-semibold mb-4 text-foreground">
                  Parsed Categories
                </p>
                <div className="space-y-3">
                  {categories.map((cat) => (
                    <div key={cat.name} className="flex items-center gap-3">
                      <span className="text-sm font-medium w-40 text-foreground">
                        {cat.name}
                      </span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        className="w-20 px-3 py-2 rounded-md border-2 border-border bg-transparent text-foreground focus:outline-none focus:ring-0 focus:border-primary transition-colors"
                        value={cat.weight}
                        onChange={(e) =>
                          updateCategoryWeight(cat.name, parseFloat(e.target.value) || 0)
                        }
                      />
                      <span className="text-sm font-medium text-muted-foreground">%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <Card title="Paste Grades">
            <textarea
              className="w-full h-48 px-4 py-3 rounded-md border-2 border-border bg-transparent text-foreground placeholder-muted-foreground resize-none focus:outline-none focus:ring-0 focus:border-primary transition-colors"
              placeholder="Paste your grades here...&#10;&#10;Example:&#10;HW1: 85/100&#10;Quiz1: 18/20&#10;Midterm: 88/100"
              value={gradesText}
              onChange={(e) => handleGradesChange(e.target.value)}
            />
            {assignments.length > 0 && (
              <div className="mt-6">
                <p className="text-sm font-semibold mb-4 text-foreground">
                  Parsed Assignments ({assignments.length})
                </p>
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {assignments.map((a) => (
                    <div
                      key={a.name}
                      className="flex items-center gap-3 text-sm p-3 rounded-md border-2 border-border bg-transparent"
                    >
                      <span className="font-medium flex-1 truncate text-foreground">
                        {a.name}
                      </span>
                      <span className="font-semibold whitespace-nowrap text-primary">
                        {a.pointsEarned}/{a.pointsPossible}
                      </span>
                      {categories.length > 1 && (
                        <select
                          className="ml-auto text-xs px-2 py-1 rounded border-2 border-border bg-card text-foreground focus:outline-none focus:ring-0 focus:border-primary transition-colors"
                          value={a.category}
                          onChange={(e) => updateAssignmentCategory(a.name, e.target.value)}
                        >
                          {categories.map((cat) => (
                            <option key={cat.name} value={cat.name}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Section 2: Overview */}
        {currentGrade && (
          <Card title="Current Grade" className="mb-8">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 rounded-lg border-2 border-primary bg-primary/5 dark:bg-primary/10">
                <div className="text-center">
                  <div className="text-5xl font-bold text-primary">
                    {currentGrade.percentage.toFixed(1)}%
                  </div>
                  <div className="text-lg font-semibold mt-2 text-foreground">
                    {currentGrade.letterGrade}
                  </div>
                  <p className="text-sm mt-1 text-muted-foreground">Current Grade</p>
                </div>
              </div>
              <div className="p-6 rounded-lg border-2 border-primary bg-primary/5 dark:bg-primary/10">
                <div className="text-center">
                  <div className="text-sm font-medium text-foreground">GPA</div>
                  <div className="text-5xl font-bold mt-2 text-primary">
                    {currentGrade.gpa.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Section 3: Target Grade Calculator */}
        {currentGrade && categories.length > 0 && (
          <Card title="Target Grade Calculator" className="mb-8">
            <div className="flex items-center gap-4 mb-6">
              <label className="font-medium text-foreground">Target Grade</label>
              <select
                className="px-3 py-2 rounded-md border-2 border-border bg-transparent text-foreground focus:outline-none focus:ring-0 focus:border-primary transition-colors"
                value={targetGrade}
                onChange={(e) => setTargetGrade(e.target.value as LetterGrade)}
              >
                {LETTER_GRADES.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
            </div>
            {finalExamRequirement && (
              <div className="p-4 rounded-lg border-2 border-primary bg-primary/5 dark:bg-primary/10">
                <p className="text-foreground">
                  To achieve a <strong>{targetGrade}</strong>, you need to score{' '}
                  <strong className="text-primary">
                    {finalExamRequirement.requiredScore.toFixed(1)}%
                  </strong>{' '}
                  on the final exam.
                </p>
              </div>
            )}
          </Card>
        )}

        {/* Section 4: Charts */}
        {(trendData.length > 0 || categoryAverages.length > 0 || categories.length > 0 || assignments.length > 0) && (
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Always show trend chart if we have assignments or categories */}
            {(assignments.length > 0 || categories.length > 0) && (
              <Card title="Score Trend">
                <TrendChart data={trendData} />
              </Card>
            )}
            {categoryAverages.length > 0 && (
              <Card title="Category Averages">
                <CategoryBarChart data={categoryAverages} />
              </Card>
            )}
            {categories.length > 0 && (
              <Card title="Weight Distribution" className="md:col-span-2">
                <WeightPieChart data={categories} />
              </Card>
            )}
          </div>
        )}

        {/* Section 5: Insights */}
        {insights.length > 0 && (
          <div className="grid md:grid-cols-3 gap-6">
            {insights.map((insight, index) => {
              const isWarning = insight.type === 'warning';
              const isSuccess = insight.type === 'success';

              const borderColor = isSuccess ? 'border-emerald-500' : 'border-primary';
              const bgColor = isSuccess ? 'bg-emerald-500/5 dark:bg-emerald-500/10' : 'bg-primary/5 dark:bg-primary/10';
              const textColor = isSuccess ? 'text-emerald-700 dark:text-emerald-300' : 'text-primary dark:text-primary';
              const title = isSuccess ? 'Strengths' : 'Areas to Improve';

              return (
                <Card key={index} title={title}>
                  <div className={`p-4 rounded-lg border-2 text-sm font-medium ${borderColor} ${bgColor} ${textColor}`}>
                    {insight.message}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

