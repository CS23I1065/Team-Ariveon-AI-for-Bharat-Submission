/**
 * Get color classes based on percentage value
 * @param percentage - The percentage value (0-100)
 * @returns Object with text and background color classes
 */
export function getPercentageColor(percentage: number) {
  if (percentage < 30) {
    return {
      text: 'text-red-600',
      bg: 'bg-red-100 dark:bg-red-900/30',
      border: 'border-red-200 dark:border-red-800',
    }
  } else if (percentage >= 30 && percentage <= 70) {
    return {
      text: 'text-yellow-600 dark:text-yellow-500',
      bg: 'bg-yellow-100 dark:bg-yellow-900/30',
      border: 'border-yellow-200 dark:border-yellow-800',
    }
  } else {
    return {
      text: 'text-green-600',
      bg: 'bg-green-100 dark:bg-green-900/30',
      border: 'border-green-200 dark:border-green-800',
    }
  }
}

/**
 * Get badge variant based on percentage
 * @param percentage - The percentage value (0-100)
 * @returns Badge variant string
 */
export function getPercentageBadgeVariant(percentage: number): 'destructive' | 'default' | 'secondary' {
  if (percentage < 30) {
    return 'destructive'
  } else if (percentage >= 30 && percentage <= 70) {
    return 'default'
  } else {
    return 'secondary'
  }
}
