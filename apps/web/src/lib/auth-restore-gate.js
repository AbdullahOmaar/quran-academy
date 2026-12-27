export const createAuthRestoreGate=()=>{let generation=0;return{begin:()=>generation,invalidate:()=>generation++,isCurrent:ticket=>ticket===generation}};
