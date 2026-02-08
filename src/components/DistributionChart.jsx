import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

export const DistributionChart = ({ data }) => {
  if (!data || data.length === 0) return null;

  // Filter out very low probability tail results for a cleaner look if the range is huge
  // But for 40k, damage usually stay in a reasonable range (0-50+)
  const chartData = data;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-zinc-900 border border-white/10 p-3 rounded-lg shadow-xl">
          <p className="text-sm font-bold text-white mb-1">{label} Total Damage</p>
          <p className="text-xs text-zinc-400">
            Probability: <span className="text-blue-400 font-mono">{(payload[0].value * 100).toFixed(2)}%</span>
          </p>
          <p className="text-[10px] text-zinc-500 mt-1 italic">
            Based on {payload[0].payload.count.toLocaleString()} occurrences
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-[250px] mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
          <XAxis 
            dataKey="damage" 
            stroke="#52525b" 
            fontSize={10}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            stroke="#52525b" 
            fontSize={10}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'white', fillOpacity: 0.05 }} />
          <Bar dataKey="probability" radius={[4, 4, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.probability > 0.05 ? '#3b82f6' : '#60a5fa'} 
                fillOpacity={0.8} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-center text-[10px] text-zinc-600 mt-2 uppercase tracking-widest font-bold">
        Damage Distribution (Probability %)
      </p>
    </div>
  );
};
