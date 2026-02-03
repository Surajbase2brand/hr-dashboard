import { motion } from 'motion/react';
import { Check, TrendingUp, TrendingDown } from 'lucide-react';
import clsx from 'clsx';

interface EmployeeCardProps {
  name: string;
  position: string;
  transactionAmount: number;
  rise: boolean;
  tasksCompleted: number;
  imgUrl: string;
}

export function EmployeeCard({
  name,
  position,
  transactionAmount,
  rise,
  tasksCompleted,
  imgUrl,
}: EmployeeCardProps) {
  const totalTasks = 5;
  const progressPercentage = (tasksCompleted / totalTasks) * 100;

  return (
    <div className="w-full p-2 lg:w-1/3">
      <div className="rounded-lg bg-card flex justify-between p-3 h-32 border border-border">
        <div className="flex-1">
          <div className="flex items-center">
            <img
              src={imgUrl}
              alt={name}
              className="w-10 h-10 rounded-full object-cover"
            />
            <div className="ml-2">
              <div className="flex items-center">
                <div className="mr-2 font-bold text-white">{name}</div>
                <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              </div>
              <div className="text-sm text-foreground">{position}</div>
            </div>
          </div>

          <div className="text-sm text-foreground mt-2">
            {tasksCompleted} from {totalTasks} tasks completed
          </div>

          {/* Progress Bar */}
          <svg
            className="w-44 mt-3"
            height="6"
            viewBox="0 0 200 6"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="200" height="6" rx="3" fill="#2D2D2D" />
            <motion.rect
              width={0}
              height="6"
              rx="3"
              fill="url(#paint0_linear)"
              initial={{ width: 0 }}
              animate={{ width: (progressPercentage / 100) * 200 }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
            <rect x="38" width="2" height="6" fill="#171717" />
            <rect x="78" width="2" height="6" fill="#171717" />
            <rect x="118" width="2" height="6" fill="#171717" />
            <rect x="158" width="2" height="6" fill="#171717" />
            <defs>
              <linearGradient id="paint0_linear" x1="0" y1="0" x2="1" y2="0">
                <stop stopColor="#8E76EF" />
                <stop offset="1" stopColor="#3912D2" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Transaction Info */}
        <div className="flex flex-col items-center ml-2">
          {rise ? (
            <TrendingUp className="w-8 h-8 text-green-500" />
          ) : (
            <TrendingDown className="w-8 h-8 text-red-500" />
          )}
          <motion.div
            className={clsx(
              rise ? 'text-green-500' : 'text-red-500',
              'font-bold text-lg'
            )}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            ${transactionAmount.toFixed(2)}
          </motion.div>
          <div className="text-sm text-foreground">Last 6 month</div>
        </div>
      </div>
    </div>
  );
}
