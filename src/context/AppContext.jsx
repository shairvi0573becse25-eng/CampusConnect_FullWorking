import React,{createContext,useContext,useEffect,useMemo,useState,useCallback}from'react';
import {api,getToken,setToken}from'../utils/api';
const C=createContext(null);
export function AppProvider({children}){
 const[events,setEvents]=useState([]),[saved,setSaved]=useState([]),[registrations,setRegistrations]=useState([]),[user,setUser]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const refresh=useCallback(async()=>{
  const list=await api('/events');setEvents(list);
  if(getToken()){
   try{
    const [me,s,r]=await Promise.all([api('/auth/me'),api('/me/saved'),api('/me/registrations')]);
    setUser(me.user);setSaved(s.map(x=>x.id));setRegistrations(r.map(x=>x.id));
   }catch{setToken(null);setUser(null);setSaved([]);setRegistrations([]);}
  }else{setUser(null);setSaved([]);setRegistrations([]);}
 },[]);
 useEffect(()=>{refresh().catch(e=>setError(e.message)).finally(()=>setLoading(false));},[refresh]);
 const login=async(email,password)=>{const d=await api('/auth/login',{method:'POST',body:JSON.stringify({email,password})});setToken(d.token);setUser(d.user);await refreshLists();};
 const signup=async(name,email,password)=>{const d=await api('/auth/register',{method:'POST',body:JSON.stringify({name,email,password})});setToken(d.token);setUser(d.user);await refreshLists();};
 const refreshLists=async()=>{const[s,r]=await Promise.all([api('/me/saved'),api('/me/registrations')]);setSaved(s.map(x=>x.id));setRegistrations(r.map(x=>x.id));};
 const logout=()=>{setToken(null);setUser(null);setSaved([]);setRegistrations([]);};
 const toggleSaved=async id=>{if(!user)throw new Error('Please sign in to save events.');if(saved.includes(id)){await api(`/me/saved/${id}`,{method:'DELETE'});setSaved(x=>x.filter(v=>v!==id));}else{await api(`/me/saved/${id}`,{method:'POST'});setSaved(x=>[...x,id]);}};
 const toggleRegistration=async id=>{if(!user)throw new Error('Please sign in to register for an event.');if(registrations.includes(id)){await api(`/me/registrations/${id}`,{method:'DELETE'});setRegistrations(x=>x.filter(v=>v!==id));}else{await api(`/me/registrations/${id}`,{method:'POST'});setRegistrations(x=>[...x,id]);}await refreshEvents();};
 const refreshEvents=async()=>setEvents(await api('/events'));
 const createEvent=async item=>{const e=await api('/events',{method:'POST',body:JSON.stringify(item)});setEvents(x=>[...x,e]);return e;};
 const value=useMemo(()=>({events,setEvents,saved,setSaved,registrations,setRegistrations,user,setUser,loading,error,login,signup,logout,toggleSaved,toggleRegistration,createEvent,refresh,refreshEvents}),[events,saved,registrations,user,loading,error,refresh]);
 return <C.Provider value={value}>{children}</C.Provider>;
}
export const useApp=()=>useContext(C);
