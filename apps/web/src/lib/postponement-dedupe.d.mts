type PostponementDedupeRow = { id:string; sessionId:string; student:string; studentId?:string; status:'pending'|'approved'|'rejected'; createdAt?:string|null }
declare function dedupePostponementRequests<T extends PostponementDedupeRow>(rows:T[]):T[]
export default dedupePostponementRequests
