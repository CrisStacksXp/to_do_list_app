const DATE_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

export function formatLongDate(date: Date = new Date()): string {
  const formatted = DATE_FORMATTER.format(date);

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
