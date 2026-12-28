// This file is also inspected by Node-side audits.  Keep all DOM work behind
// the browser boundary so importing it in tooling cannot throw at module load.
if(typeof document==='undefined'){
 if(typeof module!=='undefined')module.exports={}
}else{
const account=document.getElementById('account'),panel=document.getElementById('ownerDialog'),form=document.getElementById('ownerForm')
async function accountRequest(path,data={}){
 const response=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const result=await response.json()
 if(!response.ok)throw Error(result.error||'Account unavailable.')
 account.textContent=result.active?'Sign out':'Sign in'
 return result
}
if(window.CircuitMindRuntime?.canUseServer?.()){
 account.hidden=false
 accountRequest('session').catch(()=>{})
 account.onclick=async()=>{
  try{
   const state=await accountRequest('session')
   if(state.active){await accountRequest('logout');return}
   form.dataset.route=state.configured?'login':'register'
   $('ownerSubmit').textContent=state.configured?'Sign in':'Create owner account'
   $('passphrase').autocomplete=state.configured?'current-password':'new-password'
   $('accountError').textContent=''
   panel.showModal()
  }catch{account.textContent='Retry sign-in'}
 }
 panel.onclose=()=>form.reset()
 form.onsubmit=async e=>{
  e.preventDefault()
  $('ownerSubmit').disabled=true
  try{await accountRequest(form.dataset.route,{password:$('passphrase').value});panel.close()}
  catch(err){$('accountError').textContent=err.message}
  finally{$('ownerSubmit').disabled=false}
 }
 $('cancelOwner').onclick=()=>panel.close()
}
}
