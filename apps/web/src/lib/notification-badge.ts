export type NotificationBadgeRecord = {
  recipientId?: string | null;
  recipientUserId?: string | null;
  recipientEmail?: string | null;
  readBy?: readonly string[];
};

export type NotificationBadgeUser = { id: string; email: string };

/** Match a notification to its authenticated recipient or an academy-wide broadcast. */
export function isNotificationForAccount(
  item: NotificationBadgeRecord,
  user: NotificationBadgeUser
): boolean {
  const hasRawRecipient =
    Object.prototype.hasOwnProperty.call(item, 'recipientUserId') ||
    Object.prototype.hasOwnProperty.call(item, 'recipientEmail');

  if (hasRawRecipient) {
    const recipientUserId = item.recipientUserId ?? null;
    const recipientEmail = item.recipientEmail ?? null;

    if (recipientUserId === null && recipientEmail === null) return true;

    return recipientUserId === user.id || (
      typeof recipientEmail === 'string' &&
      user.email.trim().length > 0 &&
      recipientEmail.trim().toLowerCase() === user.email.trim().toLowerCase()
    );
  }

  const recipientId = item.recipientId ?? 'all';
  return recipientId === 'all' ||
    recipientId === user.id ||
    recipientId.toLowerCase() === user.email.toLowerCase();
}

/** Reuse one recipient rule for inbox visibility and unread-count calculations. */
export function filterNotificationsForAccount<T extends NotificationBadgeRecord>(
  notifications: readonly T[],
  user: NotificationBadgeUser
): T[] {
  return notifications.filter(item => isNotificationForAccount(item, user));
}

/** Count only unread notifications addressed to this account, after its notification source is ready. */
export function countUnreadNotifications(
  notifications: readonly NotificationBadgeRecord[],
  user: NotificationBadgeUser,
  syncReady: boolean
): number {
  if (!syncReady) return 0;

  return filterNotificationsForAccount(notifications, user)
    .filter(item => !(item.readBy || []).includes(user.id)).length;
}
