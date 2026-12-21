// Shared inspector preview. Physical artwork and schematic views are labelled
// separately so a missing image cannot masquerade as a real component.
(function(root){
 function render(part){
  const card=document.getElementById('studioSelectedCard')
  if(!card)return
  let figure=document.getElementById('studioComponentPreview')
  if(!figure){
   figure=document.createElement('figure');figure.id='studioComponentPreview'
   const pins=document.getElementById('studioSelectedPins')
   pins.insertAdjacentElement('afterend',figure)
  }
  if(!part){figure.hidden=true;return}
  figure.hidden=false
  const key=JSON.stringify([part.id,part.variant,part.asset,part.art,part.w,part.h,part.assetStatus])
  if(figure.dataset.key===key)return
  figure.dataset.key=key
  const frame=document.createElement('div'),caption=document.createElement('figcaption')
  frame.className='component-preview-frame'
  const unavailable=!Number.isFinite(part.w)||!Number.isFinite(part.h)||part.w<=0||part.h<=0||
   part.assetStatus==='ambiguous-source-artwork'||(part.art==='physical'&&!part.asset)
  if(unavailable){
   frame.textContent='Physical artwork unavailable'
   caption.textContent='Verify the exact component and pinout before wiring.'
  }else{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   svg.setAttribute('viewBox','-5 -5 '+(part.w+10)+' '+(part.h+10))
   svg.setAttribute('role','img');svg.setAttribute('aria-label',part.name+' component preview')
   svg.innerHTML=HardwareArt.defs+HardwareArt.art(part)
   frame.append(svg);HardwareArt.bind(frame)
   const statuses={
    'manufacturer-layout-illustration':'Manufacturer layout illustration · PCB geometry unverified',
    'generated-package':'Generated package view · not a complete module',
    'source-package-adapter':'Shared package illustration · verify pinout',
    'source-shared-module-artwork':'Shared board artwork · verify revision',
    'source-shared-illustration':'Shared source drawing · verify physical artwork and pinout',
    'illustrated-provisional':'Provisional illustration · verify physical positions',
    'virtual-instrument':'Virtual instrument · simulation only',
    'source-backed-illustration':'Source illustration · verify physical revision'
   }
   caption.textContent=statuses[part.assetStatus]||(part.asset?'Source artwork · verify exact revision':part.art==='symbol'?'Schematic symbol · physical artwork unavailable':'Illustration · verify physical layout')
   const image=svg.querySelector('image[data-artwork-image]')
   if(image){
    const probe=new Image()
    probe.onerror=()=>{if(figure.dataset.key===key)caption.textContent='Artwork could not be loaded. Verify the component source.'}
    probe.src=image.getAttribute('href')
   }
  }
  figure.replaceChildren(frame,caption)
 }
 root.CircuitMindComponentPreview={render}
})(window)
