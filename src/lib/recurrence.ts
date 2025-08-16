import { addDays, addWeeks, addMonths, addYears, isWeekend, startOfDay, isBefore, isAfter, isSameDay } from 'date-fns';
import type { RecurrenceRule } from '../types';

/**
 * Calculate the next occurrence date based on a recurrence rule
 */
export function calculateNextOccurrence(
  currentDate: Date,
  rule: RecurrenceRule
): Date | null {
  const { frequency, interval, daysOfWeek, dayOfMonth, monthOfYear, weekdaysOnly, endDate, maxOccurrences } = rule;
  
  let nextDate = new Date(currentDate);

  switch (frequency) {
    case 'daily':
      nextDate = addDays(currentDate, interval);
      
      // Skip weekends if weekdaysOnly is true
      while (weekdaysOnly && isWeekend(nextDate)) {
        nextDate = addDays(nextDate, 1);
      }
      break;

    case 'weekly':
      if (daysOfWeek && daysOfWeek.length > 0) {
        // Find next occurrence on specified days of week
        nextDate = findNextWeeklyOccurrence(currentDate, daysOfWeek, interval);
      } else {
        nextDate = addWeeks(currentDate, interval);
      }
      break;

    case 'monthly':
      if (dayOfMonth) {
        nextDate = addMonths(currentDate, interval);
        nextDate.setDate(Math.min(dayOfMonth, getLastDayOfMonth(nextDate)));
      } else {
        nextDate = addMonths(currentDate, interval);
      }
      break;

    case 'yearly':
      if (monthOfYear && dayOfMonth) {
        nextDate = addYears(currentDate, interval);
        nextDate.setMonth(monthOfYear - 1, dayOfMonth);
      } else {
        nextDate = addYears(currentDate, interval);
      }
      break;

    default:
      return null;
  }

  // Check if we've exceeded the end date
  if (endDate && isAfter(nextDate, endDate)) {
    return null;
  }

  return nextDate;
}

/**
 * Find the next weekly occurrence based on specified days of week
 */
function findNextWeeklyOccurrence(
  currentDate: Date,
  daysOfWeek: number[],
  interval: number
): Date {
  const currentDay = currentDate.getDay();
  const sortedDays = [...daysOfWeek].sort((a, b) => a - b);
  
  // Find next day in the current week
  const nextDayThisWeek = sortedDays.find(day => day > currentDay);
  
  if (nextDayThisWeek !== undefined) {
    // Next occurrence is in the current week
    const daysToAdd = nextDayThisWeek - currentDay;
    return addDays(currentDate, daysToAdd);
  } else {
    // Next occurrence is in a future week
    const weeksToAdd = interval;
    const firstDayNextCycle = sortedDays[0];
    const daysToAdd = (7 * weeksToAdd) - currentDay + firstDayNextCycle;
    return addDays(currentDate, daysToAdd);
  }
}

/**
 * Get the last day of the month for a given date
 */
function getLastDayOfMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

/**
 * Generate multiple future occurrences for preview
 */
export function generateOccurrencePreview(
  startDate: Date,
  rule: RecurrenceRule,
  count: number = 10
): Date[] {
  const occurrences: Date[] = [];
  let currentDate = startOfDay(startDate);
  
  for (let i = 0; i < count; i++) {
    const nextDate = calculateNextOccurrence(currentDate, rule);
    if (!nextDate) break;
    
    occurrences.push(nextDate);
    currentDate = nextDate;
  }
  
  return occurrences;
}

/**
 * Check if a task should be generated for a given date
 */
export function shouldGenerateTask(
  seriesStartDate: Date,
  rule: RecurrenceRule,
  targetDate: Date,
  lastGenerated?: Date
): boolean {
  // Don't generate if we've already generated for this date or later
  if (lastGenerated && !isBefore(targetDate, lastGenerated)) {
    return false;
  }
  
  // Check if target date matches the recurrence pattern
  const occurrences = generateOccurrencePreview(seriesStartDate, rule, 100);
  return occurrences.some(date => isSameDay(date, targetDate));
}

/**
 * Get a human-readable description of the recurrence rule
 */
export function getRecurrenceDescription(rule: RecurrenceRule): string {
  const { frequency, interval, daysOfWeek, dayOfMonth, monthOfYear, weekdaysOnly, endDate } = rule;
  
  let description = '';
  
  // Base frequency
  switch (frequency) {
    case 'daily':
      if (interval === 1) {
        description = weekdaysOnly ? 'Every weekday' : 'Daily';
      } else {
        description = `Every ${interval} days`;
        if (weekdaysOnly) description += ' (weekdays only)';
      }
      break;
      
    case 'weekly':
      if (daysOfWeek && daysOfWeek.length > 0) {
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const selectedDays = daysOfWeek.map(day => dayNames[day]).join(', ');
        if (interval === 1) {
          description = `Weekly on ${selectedDays}`;
        } else {
          description = `Every ${interval} weeks on ${selectedDays}`;
        }
      } else {
        description = interval === 1 ? 'Weekly' : `Every ${interval} weeks`;
      }
      break;
      
    case 'monthly':
      if (dayOfMonth) {
        const suffix = getOrdinalSuffix(dayOfMonth);
        description = interval === 1 
          ? `Monthly on the ${dayOfMonth}${suffix}`
          : `Every ${interval} months on the ${dayOfMonth}${suffix}`;
      } else {
        description = interval === 1 ? 'Monthly' : `Every ${interval} months`;
      }
      break;
      
    case 'yearly':
      if (monthOfYear && dayOfMonth) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                       'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthName = months[monthOfYear - 1];
        const suffix = getOrdinalSuffix(dayOfMonth);
        description = interval === 1 
          ? `Yearly on ${monthName} ${dayOfMonth}${suffix}`
          : `Every ${interval} years on ${monthName} ${dayOfMonth}${suffix}`;
      } else {
        description = interval === 1 ? 'Yearly' : `Every ${interval} years`;
      }
      break;
  }
  
  // Add end condition
  if (endDate) {
    description += ` until ${endDate.toLocaleDateString()}`;
  }
  
  return description;
}

/**
 * Get ordinal suffix for numbers (1st, 2nd, 3rd, etc.)
 */
function getOrdinalSuffix(num: number): string {
  const j = num % 10;
  const k = num % 100;
  if (j === 1 && k !== 11) return 'st';
  if (j === 2 && k !== 12) return 'nd';
  if (j === 3 && k !== 13) return 'rd';
  return 'th';
}

/**
 * Validate a recurrence rule
 */
export function validateRecurrenceRule(rule: RecurrenceRule): string[] {
  const errors: string[] = [];
  
  if (rule.interval < 1) {
    errors.push('Interval must be at least 1');
  }
  
  if (rule.frequency === 'weekly' && rule.daysOfWeek) {
    if (rule.daysOfWeek.length === 0) {
      errors.push('At least one day of the week must be selected');
    }
    if (rule.daysOfWeek.some(day => day < 0 || day > 6)) {
      errors.push('Invalid day of week');
    }
  }
  
  if (rule.frequency === 'monthly' && rule.dayOfMonth) {
    if (rule.dayOfMonth < 1 || rule.dayOfMonth > 31) {
      errors.push('Day of month must be between 1 and 31');
    }
  }
  
  if (rule.frequency === 'yearly') {
    if (rule.monthOfYear && (rule.monthOfYear < 1 || rule.monthOfYear > 12)) {
      errors.push('Month must be between 1 and 12');
    }
    if (rule.dayOfMonth && (rule.dayOfMonth < 1 || rule.dayOfMonth > 31)) {
      errors.push('Day of month must be between 1 and 31');
    }
  }
  
  return errors;
}
