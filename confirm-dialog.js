// Accessible, promise-based confirmation used by browser features.
(function(root){
  if(typeof document==='undefined') return
  const dialog=document.getElementById('confirmDialog')
  if(!dialog) return
  const message=dialog.querySelector('[data-confirm-message]')
  const accept=dialog.querySelector('[data-confirm-accept]')
  const cancel=dialog.querySelector('[data-confirm-cancel]')
  let pending=null
  const finish=value=>{if(!pending)return;const resolve=pending;pending=null;if(dialog.open)dialog.close(value?'accept':'cancel');resolve(value)}
  accept?.addEventListener('click',()=>finish(true));cancel?.addEventListener('click',()=>finish(false))
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish(false)})
  dialog.addEventListener('close',()=>{if(pending){const resolve=pending;pending=null;resolve(dialog.returnValue==='accept')}})
  root.CircuitMindConfirm=(text,options={})=>{if(pending)finish(false);message.textContent=String(text||'Please confirm this action.');accept.textContent=options.acceptLabel||'Continue';cancel.textContent=options.cancelLabel||'Cancel';return new Promise(resolve=>{pending=resolve;if(typeof dialog.showModal==='function'){dialog.returnValue='';dialog.showModal()}else{pending=null;resolve(false);return}accept.focus()})}
})(window)
