(() => {
 const storageKey = 'kulas-cookbook-owner'
 const lifetime = 55 * 60 * 1000
 function read(){
  try{
   const session = JSON.parse(sessionStorage.getItem(storageKey))
   if(session && typeof session.token === 'string' && Date.now() < session.expiresAt) return session
   sessionStorage.removeItem(storageKey)
  }catch{}
  return null
 }
 function remember(token){
  try{
   if(typeof token === 'string' && token && read()?.token !== token){
    sessionStorage.setItem(storageKey, JSON.stringify({token, expiresAt:Date.now()+lifetime}))
   }
  }catch{}
 }
 function clear(token){
  try{
   if(!token || read()?.token === token) sessionStorage.removeItem(storageKey)
  }catch{}
 }
 async function verify(session){
  try{
   const response = await fetch('https://jiizgukpsfwjkunvpapm.supabase.co/rest/v1/rpc/cookbook_is_owner',{
    method:'POST', cache:'no-store', signal:AbortSignal.timeout(8000),
    headers:{apikey:'sb_publishable_4DF739iX3k7_tqcweEbWCg_tEddZ9GM',Authorization:'Bearer '+session.token,'Content-Type':'application/json'},
    body:'{}'
   })
   if(response.ok && await response.json() === true) return true
   if(response.ok || response.status === 401 || response.status === 403) clear(session.token)
  }catch{}
  return false
 }
 window.cookbookOwnerSession={read,remember,clear,verify}
 const shortcut=document.getElementById('ownerDashboard')
 if(shortcut && shortcut.hasAttribute('data-verify-owner')){
  let generation=0, timer
  window.addEventListener('pageshow',async()=>{
   const current=++generation,session=read()
   clearTimeout(timer);shortcut.hidden=true
   if(session && await verify(session) && current===generation && read()?.token===session.token){
    shortcut.hidden=false
    timer=setTimeout(()=>shortcut.hidden=true,Math.max(0,session.expiresAt-Date.now()))
   }
  })
  window.addEventListener('pagehide',()=>{generation++;clearTimeout(timer);shortcut.hidden=true})
 }
})()
