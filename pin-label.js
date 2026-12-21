// KiCad uses ~{name} for overbars. Keep raw source labels in the model.
(function(root){
 function format(value){
  const raw=String(value??''),name=raw.replace(/^connector\d+\s*[·:|]\s*(.+)$/i,'$1')
  const activeLow=/^~\{[^{}]+\}$/.test(name)
  const text=/^connector\d+$/i.test(name)?'Name unknown':name.replace(/~\{([^{}]+)\}/g,activeLow?'$1':'¬$1')
  return {text,activeLow,raw}
 }
 if(typeof module!=='undefined')module.exports={format}
 else root.CircuitMindPinLabel={format}
})(typeof window!=='undefined'?window:globalThis)
