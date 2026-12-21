// KiCad uses ~{name} for overbars. Keep raw source labels in the model.
(function(root){
 function format(value){
  const raw=String(value??''),activeLow=/^~\{[^{}]+\}$/.test(raw)
  return {text:raw.replace(/~\{([^{}]+)\}/g,activeLow?'$1':'¬$1'),activeLow,raw}
 }
 if(typeof module!=='undefined')module.exports={format}
 else root.CircuitMindPinLabel={format}
})(typeof window!=='undefined'?window:globalThis)
