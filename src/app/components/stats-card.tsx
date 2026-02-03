import { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface StatsCardProps {
  title: string;
  count: number;
  icon: LucideIcon;
  color: string;
  subtitle?: string;
}

export function StatsCard({ title, count, icon: Icon, color, subtitle }: StatsCardProps) {
  return (
    <motion.div
      className="w-full p-2 lg:w-1/4 md:w-1/2"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="rounded-lg bg-card border border-border p-4 h-full">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="text-sm text-foreground mb-1">{title}</div>
            <motion.div
              className="text-3xl font-bold text-white"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              {count}
            </motion.div>
            {subtitle && (
              <div className="text-xs text-muted-foreground mt-1">{subtitle}</div>
            )}
          </div>
          <div
            className="w-12 h-12 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: color }}
          >
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
