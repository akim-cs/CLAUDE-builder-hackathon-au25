import { CategoryAverage, TrendDataPoint, Insight } from '@/types';

interface PrioritizedInsight extends Insight {
  priority: number; // Higher = more important
}

/**
 * Generate insights based on category averages and trend data
 * Returns top 3 insights: 1 helpful (success) and 2 for improvement (warnings)
 */
export function generateInsights(
  categoryAverages: CategoryAverage[],
  trendData: TrendDataPoint[]
): Insight[] {
  const allInsights: PrioritizedInsight[] = [];

  if (categoryAverages.length === 0 || trendData.length === 0) {
    return [];
  }

  const completedCategories = categoryAverages.filter(c => c.completed > 0);

  if (completedCategories.length === 0) {
    return [];
  }

  // Calculate overall performance
  const totalWeight = completedCategories.reduce((sum, c) => sum + c.weight, 0);
  const overallAvg = totalWeight > 0
    ? completedCategories.reduce((sum, c) => sum + (c.average * c.weight / 100), 0) / totalWeight * 100
    : 0;

  // === HELPFUL INSIGHTS (SUCCESS) ===
  if (overallAvg >= 90) {
    allInsights.push({
      type: 'success',
      message: `🎉 Excellent overall performance! Your weighted average is ${overallAvg.toFixed(1)}%. Keep up the great work!`,
      priority: 100,
    });
  } else if (overallAvg >= 80) {
    allInsights.push({
      type: 'success',
      message: `Good work! Your weighted average is ${overallAvg.toFixed(1)}%. You're on track for a strong grade.`,
      priority: 95,
    });
  }

  // High-performing categories
  const highPerformers = completedCategories.filter(c => c.average >= 90 && c.weight > 10);
  if (highPerformers.length > 0) {
    const best = highPerformers.sort((a, b) => b.average - a.average)[0];
    allInsights.push({
      type: 'success',
      message: `Great job on ${best.category}! You're maintaining ${best.average.toFixed(1)}% average.`,
      priority: 80,
    });
  }

  // === IMPROVEMENT INSIGHTS (WARNINGS) ===

  // Low-performing high-weight categories (highest priority warning)
  const lowPerformers = completedCategories.filter(c => c.average < 70 && c.weight > 10);
  if (lowPerformers.length > 0) {
    const worst = lowPerformers.sort((a, b) => a.average - b.average)[0];
    allInsights.push({
      type: 'warning',
      message: `${worst.category} is below 70% (${worst.average.toFixed(1)}%) and worth ${worst.weight}% of your grade. Focus on improving this.`,
      priority: 95,
    });
  }

  // Large performance gap between categories
  if (completedCategories.length > 1) {
    const sorted = [...completedCategories].sort((a, b) => b.average - a.average);
    const highest = sorted[0];
    const lowest = sorted[sorted.length - 1];

    if (highest.average - lowest.average > 15) {
      allInsights.push({
        type: 'warning',
        message: `${lowest.category} (${lowest.average.toFixed(1)}%) is significantly lower than ${highest.category} (${highest.average.toFixed(1)}%). Consider focusing more on ${lowest.category}.`,
        priority: 85,
      });
    }
  }

  // Declining trend in recent assignments
  const categoryTrends = new Map<string, TrendDataPoint[]>();
  for (const point of trendData) {
    const category = point.category || 'Other';
    if (!categoryTrends.has(category)) {
      categoryTrends.set(category, []);
    }
    categoryTrends.get(category)!.push(point);
  }

  for (const [category, points] of categoryTrends.entries()) {
    if (points.length >= 3) {
      const sorted = [...points].sort((a, b) => {
        if (a.date && b.date) {
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        }
        return a.name.localeCompare(b.name);
      });

      const recent = sorted.slice(-3);
      const older = sorted.slice(0, Math.min(3, sorted.length - 3));

      if (older.length > 0) {
        const recentAvg = recent.reduce((sum, d) => sum + d.score, 0) / recent.length;
        const olderAvg = older.reduce((sum, d) => sum + d.score, 0) / older.length;

        if (recentAvg < olderAvg - 5) {
          allInsights.push({
            type: 'warning',
            message: `${category} scores have dropped by ${(olderAvg - recentAvg).toFixed(1)}% recently. Review your approach for this category.`,
            priority: 75,
          });
        }
      }
    }
  }

  // Sort by priority and filter: 1 success, 2 warnings
  const successInsights = allInsights
    .filter(i => i.type === 'success')
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 1);

  const warningInsights = allInsights
    .filter(i => i.type === 'warning')
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 2);

  const topInsights = [...successInsights, ...warningInsights];

  return topInsights.map(({ priority, ...insight }) => insight);
}

