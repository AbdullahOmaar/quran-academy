export type LocalMushafPosition = { pageNumber: number; wordId?: string }
export type RestoredMushafPosition = LocalMushafPosition & {
  sequence: number
  isVisible: boolean
  source: 'remote' | 'local'
}
export type RemoteMushafPosition = {
  pageNumber?: number
  wordId?: string
  sequence?: number
  isVisible?: boolean
}
export function readLocalMushafPosition(storage: Pick<Storage, 'getItem'>, sessionId: string): LocalMushafPosition | null
export function writeLocalMushafPosition(storage: Pick<Storage, 'setItem'>, sessionId: string, position: LocalMushafPosition): boolean
export function restoreMushafPosition(sessionId: string, storage: Pick<Storage, 'getItem'>, loadRemote: (sessionId: string) => Promise<RemoteMushafPosition | null>): Promise<RestoredMushafPosition | null>
