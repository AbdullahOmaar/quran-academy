export type AuthRestoreTicket = number;

export interface AuthRestoreGate {
  begin(): AuthRestoreTicket;
  invalidate(): void;
  isCurrent(ticket: AuthRestoreTicket): boolean;
}

export function createAuthRestoreGate(): AuthRestoreGate;
