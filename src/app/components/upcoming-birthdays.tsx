import { Cake, Gift } from 'lucide-react';
import { Birthday } from '@/app/services/hr-data-service';

interface UpcomingBirthdaysProps {
  birthdays: Birthday[];
}

export function UpcomingBirthdays({ birthdays }: UpcomingBirthdaysProps) {
  const calculateDaysUntil = (dateStr: string) => {
    try {
      const parts = dateStr.split(' ');
      if (parts.length < 2) return null;
      
      const day = parseInt(parts[0]);
      const monthName = parts[1];
      
      const monthMap: { [key: string]: number } = {
        'January': 0, 'February': 1, 'March': 2, 'April': 3,
        'May': 4, 'June': 5, 'July': 6, 'August': 7,
        'September': 8, 'October': 9, 'November': 10, 'December': 11
      };
      
      const month = monthMap[monthName];
      if (month === undefined) return null;
      
      const today = new Date();
      const birthdayThisYear = new Date(today.getFullYear(), month, day);
      
      let daysUntil = Math.ceil((birthdayThisYear.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntil < 0) {
        const birthdayNextYear = new Date(today.getFullYear() + 1, month, day);
        daysUntil = Math.ceil((birthdayNextYear.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      }
      
      return daysUntil;
    } catch {
      return null;
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const colors = ['bg-purple-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-pink-500'];

  return (
    <div className="w-full p-2 lg:w-1/2">
      <div className="rounded-lg bg-card border border-border p-4 h-80 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold flex items-center">
            <Cake className="w-5 h-5 mr-2" />
            Upcoming Birthdays
          </h3>
          <span className="text-sm text-foreground">{birthdays.length} this month</span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          {birthdays.length === 0 ? (
            <div className="flex items-center justify-center h-full text-foreground">
              No upcoming birthdays
            </div>
          ) : (
            birthdays.map((birthday, index) => {
              const daysUntil = calculateDaysUntil(birthday['Date of Birth']);
              return (
                <div
                  key={index}
                  className="flex items-center p-3 rounded-lg bg-secondary hover:bg-muted transition-colors"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                      colors[index % colors.length]
                    }`}
                  >
                    {getInitials(birthday.Name)}
                  </div>
                  <div className="ml-3 flex-1">
                    <div className="font-bold text-white">{birthday.Name}</div>
                    <div className="text-sm text-foreground">{birthday['Date of Birth']}</div>
                  </div>
                  <div className="flex items-center">
                    {daysUntil !== null && (
                      <div className="text-right">
                        <div className="text-sm font-bold text-primary">
                          {daysUntil === 0 ? 'Today!' : `${daysUntil} days`}
                        </div>
                        <Gift className="w-4 h-4 text-yellow-500 mx-auto mt-1" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
