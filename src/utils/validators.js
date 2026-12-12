export const validateActivity = (activity) => {
  const errors = {}
  if (!activity.title?.trim()) errors.title = 'Activity title is required.'
  if (!Number.isFinite(Number(activity.duration)) || Number(activity.duration) < 0) errors.duration = 'Duration must be a non-negative number.'
  if (!Number.isFinite(Number(activity.cost)) || Number(activity.cost) < 0) errors.cost = 'Cost must be a non-negative number.'
  if (!activity.dayId) errors.dayId = 'Choose a day.'
  return errors
}
export const validateBudget = (value) => Number.isFinite(Number(value)) && Number(value) >= 0