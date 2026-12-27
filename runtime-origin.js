(function(root){
 'use strict'
 const canUseServer=()=>{
  const protocol=root?.location?.protocol
  return protocol==='http:'||protocol==='https:'
 }
 root.CircuitMindRuntime=Object.freeze({canUseServer})
})(typeof window!=='undefined'?window:globalThis)
