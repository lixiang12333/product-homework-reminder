import { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CalendarIcon, Clock } from 'lucide-react';

interface DateTimePickerProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function DateTimePicker({
  value,
  onChange,
  placeholder = '选择日期和时间'
}: DateTimePickerProps) {
  const [date, setDate] = useState<Date | undefined>(
    value ? parseISO(value) : undefined
  );
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (value) {
      setDate(parseISO(value));
    }
  }, [value]);

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (!selectedDate) return;
    
    let newDate = new Date(selectedDate);
    if (date) {
      newDate.setHours(date.getHours(), date.getMinutes());
    } else {
      newDate.setHours(23, 59);
    }
    
    setDate(newDate);
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!date) return;
    const [hours, minutes] = e.target.value.split(':').map(Number);
    const newDate = new Date(date);
    newDate.setHours(hours, minutes);
    setDate(newDate);
  };

  const handleConfirm = () => {
    if (date) {
      onChange(date.toISOString());
      setOpen(false);
    }
  };

  const formatDateTime = (date: Date) => {
    return format(date, 'yyyy年MM月dd日 HH:mm');
  };

  const formatTime = (date: Date) => {
    return format(date, 'HH:mm');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-start text-left font-normal',
            !date && 'text-muted-foreground'
          )}
          style={{
            background: 'oklch(0.178 0.022 264)',
            border: '1px solid oklch(0.28 0.025 264)',
            color: 'oklch(0.951 0.008 248)'
          }}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? formatDateTime(date) : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0"
        align="start"
        style={{
          background: 'oklch(0.208 0.024 264)',
          border: '1px solid oklch(0.28 0.025 264)'
        }}
      >
        <div className="p-4 space-y-4">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleDateSelect}
            initialFocus
            className="rounded-md"
          />
          
          {date && (
            <div className="flex items-center gap-2 pt-2 border-t" style={{ borderColor: 'oklch(0.28 0.025 264)' }}>
              <Clock className="h-4 w-4" style={{ color: 'oklch(0.62 0.02 248)' }} />
              <input
                type="time"
                value={formatTime(date)}
                onChange={handleTimeChange}
                className="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
                style={{
                  background: 'oklch(0.178 0.022 264)',
                  border: '1px solid oklch(0.28 0.025 264)',
                  color: 'oklch(0.951 0.008 248)'
                }}
              />
            </div>
          )}
          
          <Button
            className="w-full"
            onClick={handleConfirm}
            disabled={!date}
            style={{ background: 'oklch(0.585 0.22 264)' }}
          >
            确认选择
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
