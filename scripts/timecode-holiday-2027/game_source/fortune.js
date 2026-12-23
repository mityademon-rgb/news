import {predictions} from './predictions.js';
export const KEY='timecode:forest3d:holiday2027-horoscope-v2';
export function moscowDay(date=new Date()){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).format(date)}
export function read(storage){try{let s=JSON.parse(storage.getItem(KEY)||'{}');return {users:s.users||{},days:s.days||{}}}catch{return {users:{},days:{}}}}
export function issue(state,participant,day,random=Math.random){
 if(!participant||!/^\d{4}-\d{2}-\d{2}$/.test(day))throw new Error('Неверные данные');
 const given=state.days[day]??(state.days[day]={});if(given[participant]!==undefined)return given[participant];
 const used=new Set(Object.values(given));const seen=new Set(Object.values(state.days).flatMap(d=>d[participant]===undefined?[]:[d[participant]]));
 let options=predictions.map((_,i)=>i).filter(i=>!used.has(i)&&!seen.has(i));if(!options.length)options=predictions.map((_,i)=>i).filter(i=>!used.has(i));
 if(!options.length)throw new Error('Сегодня все предсказания разобрали!');
 const id=options[Math.floor(Math.min(.999999999,Math.max(0,random()))*options.length)];given[participant]=id;return id;
}
export async function persistedIssue(storage,participant,day){
 const run=()=>{const state=read(storage);const id=issue(state,participant,day);storage.setItem(KEY,JSON.stringify(state));return predictions[id];};
 return globalThis.navigator?.locks?.request? navigator.locks.request(KEY,run):run();
}
export {predictions};
