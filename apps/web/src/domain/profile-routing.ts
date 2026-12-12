export type AuthenticatedRole='owner'|'admin'|'teacher'|'assistant'|'student'|'guardian'|string;
export type IdentityLoadState='loading'|'ready'|'signed-out'|'unavailable';

/** Resolve the avatar action from the authenticated account only. */
export function profileEntryRoute(state:IdentityLoadState,role?:AuthenticatedRole|null):string|null {
  if(state==='loading')return null;
  if(state==='signed-out'||state==='unavailable')return '?login';
  return role==='student'||role==='teacher'?'?profile':'?account';
}

/** Post-login landing route; the role always comes from getAppContext(). */
export function authenticatedLandingRoute(role:AuthenticatedRole):string {
  if(role==='owner'||role==='admin')return '?admin-operations';
  if(role==='student'||role==='teacher')return '?profile';
  if(role==='guardian')return '?guardian';
  return '?account';
}

/** Resolve the profile view from the active membership role, never from URL state. */
export function authenticatedProfileRole(role:AuthenticatedRole|null|undefined):'student'|'teacher'|null {
  return role==='student'||role==='teacher'?role:null;
}
