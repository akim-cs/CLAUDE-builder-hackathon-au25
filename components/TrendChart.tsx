'use client';

import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendDataPoint } from '@/types';

interface TrendChartProps {
  data: TrendDataPoint[];
}

// Color palette for different categories - shadcn style
const COLORS = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // purple
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#f97316', // orange
  '#6366f1', // indigo
  '#14b8a6', // teal
];

export default function TrendChart({ data }: TrendChartProps) {
  // Transform data to show trends by category
  const chartData = useMemo(() => {
    if (data.length === 0) return [];

    // Group by category
    const categoryMap = new Map<string, TrendDataPoint[]>();
    for (const point of data) {
      const category = point.category || 'Other';
      if (!categoryMap.has(category)) {
        categoryMap.set(category, []);
      }
      categoryMap.get(category)!.push(point);
    }

    // Get all unique assignment names (sorted by date if available)
    const allNames = new Set<string>();
    for (const point of data) {
      allNames.add(point.name);
    }
    
    // Sort names by date if available, otherwise alphabetically
    const sortedNames = Array.from(allNames).sort((a, b) => {
      const pointA = data.find(p => p.name === a);
      const pointB = data.find(p => p.name === b);
      if (pointA?.date && pointB?.date) {
        return new Date(pointA.date).getTime() - new Date(pointB.date).getTime();
      }
      if (pointA?.date) return -1;
      if (pointB?.date) return 1;
      return a.localeCompare(b);
    });

    // Create chart data structure
    const result: any[] = [];
    for (const name of sortedNames) {
      const entry: any = { name };
      
      // Add score for each category that has this assignment
      for (const [category, points] of categoryMap.entries()) {
        const point = points.find(p => p.name === name);
        if (point) {
          entry[category] = point.score;
        }
      }
      
      result.push(entry);
    }

    return result;
  }, [data]);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set<string>();
    for (const point of data) {
      if (point.category) {
        cats.add(point.category);
      }
    }
    return Array.from(cats);
  }, [data]);

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <p className="mb-2">No assignment data available</p>
          <p className="text-sm">Paste your grades to see trends over time</p>
        </div>
      </div>
    );
  }

  if (categories.length === 0) {
    // Fallback to single line if no categories - use original data structure
    const singleLineData = data.map(point => ({
      name: point.name,
      score: point.score,
    })).sort((a, b) => {
      const pointA = data.find(p => p.name === a.name);
      const pointB = data.find(p => p.name === b.name);
      if (pointA?.date && pointB?.date) {
        return new Date(pointA.date).getTime() - new Date(pointB.date).getTime();
      }
      if (pointA?.date) return -1;
      if (pointB?.date) return 1;
      return a.name.localeCompare(b.name);
    });

    return (
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={singleLineData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="name" 
            angle={-45}
            textAnchor="end"
            height={100}
            tick={{ fontSize: 12 }}
          />
          <YAxis 
            domain={[0, 100]}
            label={{ value: 'Score (%)', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip 
            formatter={(value: number) => [`${value.toFixed(1)}%`, 'Score']}
          />
          <Line 
            type="monotone" 
            dataKey="score" 
            stroke="#3b82f6" 
            strokeWidth={2}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 80 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis 
          dataKey="name" 
          angle={-45}
          textAnchor="end"
          height={100}
          tick={{ fontSize: 11 }}
        />
        <YAxis 
          domain={[0, 100]}
          label={{ value: 'Score (%)', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip 
          formatter={(value: number, name: string) => [
            value !== undefined && value !== null ? `${value.toFixed(1)}%` : 'N/A',
            name
          ]}
        />
        <Legend />
        {categories.map((category, index) => (
          <Line
            key={category}
            type="monotone"
            dataKey={category}
            stroke={COLORS[index % COLORS.length]}
            strokeWidth={2}
            dot={{ r: 4 }}
            connectNulls={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

