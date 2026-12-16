export type SafeMonitoringKind='client_error'|'unhandled_rejection'|'health_check'|'deployment';
export function createSafeMonitoringEvent(input:{kind:SafeMonitoringKind;pathname?:string;release?:string;now?:number}):Readonly<{kind:SafeMonitoringKind;release:string;route:string;role:string;at:string}>;
export function recordSafeMonitoringEvent(input:{kind:SafeMonitoringKind;pathname?:string;release?:string;now?:number}):Readonly<{kind:SafeMonitoringKind;release:string;route:string;role:string;at:string}>;
export function readRecentSafeMonitoringEvents():ReadonlyArray<Readonly<{kind:SafeMonitoringKind;release:string;route:string;role:string;at:string}>>;
