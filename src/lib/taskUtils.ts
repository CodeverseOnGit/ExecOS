/**
 * Get the overdue label for a task
 * @param overdueDays - Number of days the task has been overdue
 * @returns The overdue label or empty string if not overdue
 */
export function getOverdueLabel(overdueDays: number): string {
  if (overdueDays === 0) {
    return ''
  }
  if (overdueDays === 1) {
    return 'Overdue 1 day'
  }
  return `Overdue ${overdueDays} days`
}

/**
 * Get the CSS class for overdue styling
 * @param overdueDays - Number of days the task has been overdue
 * @returns The CSS class name or empty string
 */
export function getOverdueBadgeClass(overdueDays: number): string {
  if (overdueDays === 0) {
    return ''
  }
  if (overdueDays === 1) {
    return 'badge-overdue-1'
  }
  return 'badge-overdue-multiple'
}
