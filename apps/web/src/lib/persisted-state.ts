import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'

function normalizeStoredValue<T>(value:unknown,initial:T,key:string):T{
 if(value===null||value===undefined)return initial;
 if(Array.isArray(initial)){
  if(!Array.isArray(value))return initial;
  return value.filter((item):item is Record<string,unknown>=>Boolean(item)&&typeof item==='object'&&!Array.isArray(item)).map(item=>{
   const record={...item};
   if(typeof record.id!=='string'||!record.id.trim())record.id=crypto.randomUUID();
   if('readBy' in record&&!Array.isArray(record.readBy))record.readBy=[];
   if('students' in record&&!Array.isArray(record.students))record.students=[];
   if('days' in record&&!Array.isArray(record.days))record.days=[];
   return record;
  }) as T;
 }
 if(key==='ward-chat-threads-v1'&&typeof value==='object'&&!Array.isArray(value)){
  return Object.fromEntries(Object.entries(value as Record<string,unknown>).map(([id,messages])=>[id,Array.isArray(messages)?messages.filter(message=>typeof message==='string'):[]])) as T;
 }
 return typeof value==='object'&&typeof initial==='object'&&!Array.isArray(value)&&!Array.isArray(initial)?value as T:initial;
}
function readStoredState<T>(key:string,initial:T):T{try{const raw=localStorage.getItem(key);return raw?normalizeStoredValue<T>(JSON.parse(raw),initial,key):initial}catch{return initial}}
export export function useStoredState<T>(key:string,initial:T):[T,Dispatch<SetStateAction<T>>]{
 const keyRef=useRef(key);
 const initialRef=useRef(initial);initialRef.current=initial;
 const [storedValue,setStoredValue]=useState<T>(()=>readStoredState(key,initial));
 const firstWrite=useRef(true);
 const skipPersist=useRef(false);
 useEffect(()=>{
  if(keyRef.current===key)return;
  keyRef.current=key;
  skipPersist.current=true;
  setStoredValue(readStoredState(key,initialRef.current));
 },[key]);
 const setValue=useCallback<Dispatch<SetStateAction<T>>>(update=>{
  setStoredValue(current=>{
   const base=keyRef.current===key?current:readStoredState(key,initialRef.current);
   const next=typeof update==='function'?(update as (previous:T)=>T)(base):update;
   keyRef.current=key;
   return next;
  });
 },[key]);
 const value=keyRef.current===key?storedValue:initial;
 useEffect(()=>{
  if(keyRef.current!==key)return;
  if(skipPersist.current){skipPersist.current=false;return}
  try{localStorage.setItem(key,JSON.stringify(value))}catch{}
  if(firstWrite.current){firstWrite.current=false;return}
  window.dispatchEvent(new CustomEvent('ward-local-state',{detail:{key,value}}));
  // This is a device cache only. Domain writes must use typed server operations.
 },[key,value]);
 useEffect(()=>{
  const onStorage=(event:StorageEvent)=>{
   if(event.key!==key||keyRef.current!==key)return;
   try{
    const next=event.newValue===null?initialRef.current:normalizeStoredValue<T>(JSON.parse(event.newValue),initialRef.current,key);
    setStoredValue(current=>{
     if(JSON.stringify(current)===JSON.stringify(next))return current;
     skipPersist.current=true;
     return next;
    });
   }catch{}
  };
  const onLocalState=(event:Event)=>{
   const detail=(event as CustomEvent<{key:string;value:unknown}>).detail;
   if(detail?.key!==key||keyRef.current!==key)return;
   const next=normalizeStoredValue<T>(detail.value,initialRef.current,key);
   setStoredValue(current=>{if(JSON.stringify(current)===JSON.stringify(next))return current;skipPersist.current=true;return next});
  };
  window.addEventListener('storage',onStorage);
  window.addEventListener('ward-local-state',onLocalState);
  return ()=>{window.removeEventListener('storage',onStorage);window.removeEventListener('ward-local-state',onLocalState)};
 },[key]);
 return [value,setValue];
}
