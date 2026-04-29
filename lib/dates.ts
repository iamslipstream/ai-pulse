export function daysSince(iso: string): number {
  const then = new Date(iso).getTime();
  const now = Date.now();
  return Math.floor((now - then) / (1000 * 60 * 60 * 24));
}

export function formatRelative(iso: string): string {
  const days = daysSince(iso);
  if (days < 0) {
    const inDays = -days;
    if (inDays === 0) return 'Today';
    if (inDays === 1) return 'Tomorrow';
    if (inDays < 30) return `In ${inDays} days`;
    if (inDays < 365) return `In ${Math.round(inDays / 30)} months`;
    return `In ${Math.round(inDays / 365)} years`;
  }
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
}

export function isRecent(iso: string, withinDays = 14): boolean {
  const days = daysSince(iso);
  return days >= 0 && days <= withinDays;
}
