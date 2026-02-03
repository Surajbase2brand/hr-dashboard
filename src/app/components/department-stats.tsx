import { Users } from 'lucide-react';
import { motion } from 'motion/react';

interface DepartmentStatsProps {
  departments: { name: string; count: number }[];
}

export function DepartmentStats({ departments }: DepartmentStatsProps) {
  const colors = [
    '#6B8DE3',
    '#7D1C8D',
    '#2f49d0',
    '#f7b91c',
    '#10b981',
    '#ef4444',
    '#8b5cf6',
    '#ec4899',
  ];

  const total = departments.reduce((sum, dept) => sum + dept.count, 0);

  return (
    <div className="w-full p-2 lg:w-1/3">
      <div className="rounded-lg bg-card border border-border p-4 h-80 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Department Distribution
          </h3>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          {departments.map((dept, index) => {
            const percentage = total > 0 ? (dept.count / total) * 100 : 0;
            const color = colors[index % colors.length];

            return (
              <div key={dept.name}>
                <div className="flex items-center justify-between mb-1">
                  <div className="text-sm text-foreground">{dept.name}</div>
                  <div className="text-sm text-white font-bold">{dept.count}</div>
                </div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
