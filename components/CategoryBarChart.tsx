'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CategoryAverage } from '@/types';

interface CategoryBarChartProps {
  data: CategoryAverage[];
}

export default function CategoryBarChart({ data }: CategoryBarChartProps) {
  const chartData = data.filter(d => d.completed > 0);

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-muted-foreground">
        No category data available
      </div>
    );
  }

  // Transform data for line chart with category index on x-axis
  const transformedData = chartData.map((d, index) => ({
    name: d.category,
    average: d.average,
    index: index + 1,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={transformedData}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
        <XAxis
          dataKey="name"
          angle={-45}
          textAnchor="end"
          height={100}
          tick={{ fontSize: 12 }}
        />
        <YAxis
          domain={[0, 100]}
          label={{ value: 'Average (%)', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip
          formatter={(value: number) => [`${value.toFixed(1)}%`, 'Category Average']}
          contentStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', border: 'none', borderRadius: '8px' }}
        />
        <Line
          type="monotone"
          dataKey="average"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ r: 5, fill: '#3b82f6' }}
          activeDot={{ r: 7 }}
          name="Category Average"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

