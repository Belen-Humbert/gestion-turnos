// Pacientes «recientes»: los que Ana quiere acompañar más de cerca.
export const RECENT_DAYS = 30;

export function isRecent(createdAt: Date, now = new Date()): boolean {
  return now.getTime() - createdAt.getTime() < RECENT_DAYS * 24 * 60 * 60 * 1000;
}
