const validPage = value => Number.isSafeInteger(value) && value >= 1 && value <= 604
const validWord = value => typeof value === 'string' && /^hafs:(?:[1-9]|[1-9]\d|10\d|11[0-4]):[1-9]\d{0,2}:[1-9]\d{0,2}$/.test(value)
const keyFor = sessionId => 'wird-mushaf-position-v2:' + sessionId

/** Read only a valid, session-scoped local fallback. */
export function readLocalMushafPosition(storage, sessionId) {
  if (!storage || typeof sessionId !== 'string' || !sessionId.trim()) return null
  try {
    const raw = storage.getItem(keyFor(sessionId))
    if (!raw) return null
    const value = JSON.parse(raw)
    if (!validPage(value?.pageNumber)) return null
    return {
      pageNumber: value.pageNumber,
      ...(validWord(value.wordId) ? { wordId: value.wordId } : {}),
    }
  } catch {
    return null
  }
}

/** Persist only after the authoritative cloud upsert has succeeded. */
export function writeLocalMushafPosition(storage, sessionId, position) {
  if (!storage || typeof sessionId !== 'string' || !sessionId.trim() ||
      !validPage(position?.pageNumber) || !validWord(position?.wordId)) return false
  try {
    storage.setItem(keyFor(sessionId), JSON.stringify({
      pageNumber: position.pageNumber,
      wordId: position.wordId,
    }))
    return true
  } catch {
    return false
  }
}

/**
 * Restore the server checkpoint first. Local storage is a fallback only when the
 * server has no usable checkpoint or the remote read is unavailable.
 */
export async function restoreMushafPosition(sessionId, storage, loadRemote) {
  const local = readLocalMushafPosition(storage, sessionId)
  try {
    const remote = await loadRemote(sessionId)
    if (remote && validPage(remote.pageNumber)) {
      return {
        pageNumber: remote.pageNumber,
        ...(validWord(remote.wordId) ? { wordId: remote.wordId } : {}),
        sequence: Number.isSafeInteger(remote.sequence) && remote.sequence > 0 ? remote.sequence : 0,
        isVisible: remote.isVisible !== false,
        source: 'remote',
      }
    }
  } catch {
    // The verified same-session local checkpoint is the deliberate offline fallback.
  }
  return local ? { ...local, sequence: 0, isVisible: true, source: 'local' } : null
}
