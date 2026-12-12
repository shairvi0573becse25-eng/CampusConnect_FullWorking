const TOKEN_KEY='campusConnectToken';
export const getToken=()=>localStorage.getItem(TOKEN_KEY);
export function setToken(token){if(token)localStorage.setItem(TOKEN_KEY,token);else localStorage.removeItem(TOKEN_KEY);}
export async function api(path,options={}){
 const headers={'Content-Type':'application/json',...(options.headers||{})};
 const token=getToken();if(token)headers.Authorization=`Bearer ${token}`;
 let response;
 try{response=await fetch(`/api${path}`,{...options,headers});}
 catch{return Promise.reject(new Error('Cannot reach the server. Check that the website server is running.'));}
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.error||'Request failed. Please try again.');
 return data;
}
