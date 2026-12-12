export const KEYS={events:'campusEvents',saved:'savedEvents',registrations:'registrations',users:'campusUsers',user:'campusCurrentUser'};
export function read(key,fallback){try{const raw=localStorage.getItem(key);if(raw===null)return fallback;const value=JSON.parse(raw);return value??fallback}catch{return fallback}}
export function write(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch(error){console.warn(`Could not save ${key} to localStorage`,error)}}
