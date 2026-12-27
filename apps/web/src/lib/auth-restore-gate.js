export function createAuthRestoreGate() {
  let generation = 0;
  return {
    begin() {
      return generation;
    },
    invalidate() {
      generation += 1;
    },
    isCurrent(ticket) {
      return ticket === generation;
    }
  };
}
