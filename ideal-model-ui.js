(function(root){
 function install(){
  const panel=document.getElementById('simulationPanel'),card=document.getElementById('studioSelectedCard')
  if(!panel||!card)return
  const supply=document.createElement('details');supply.className='pulse-echo-lab';supply.id='virtualSupplyLab'
  supply.innerHTML='<summary>Virtual DC supply</summary><p>Add an ideal test instrument to the canvas. It is not a physical component.</p><label>Voltage (V) <input id="virtualSupplyV" type="number" min="0" max="60" step="any" value="3.3"></label><label>Current limit (A) <input id="virtualSupplyA" type="number" min="0.001" max="100" step="any" value="0.5"></label><button type="button">Add virtual supply</button><p role="status"></p>'
  panel.append(supply)
  const editor=document.createElement('details');editor.id='idealModelEditor';editor.className='pulse-echo-lab';editor.hidden=true
  editor.innerHTML='<summary>Simulation model</summary><p id="idealModelNote"></p><label id="idealKindLabel">Ideal model <select id="idealPassiveKind"><option value="none">No model</option><option value="resistor">Resistor</option><option value="capacitor">Capacitor</option></select></label><label id="idealValueLabel">Value <input id="idealPassiveValue" type="number" min="0" step="any"></label><label id="idealLimitLabel">Current limit (A) <input id="idealSupplyLimit" type="number" min="0" step="any"></label><button type="button" id="idealModelSave">Save model</button><p id="idealModelStatus" role="status"></p>'
  card.append(editor)
  const get=id=>document.getElementById(id),kind=get('idealPassiveKind'),value=get('idealPassiveValue'),status=get('idealModelStatus')
  let selected=-1,mode=''
  const units=()=>{get('idealValueLabel').firstChild.textContent=mode==='supply'?'Voltage (V) ':kind.value==='capacitor'?'Capacitance (F) ':'Resistance (Ω) '}
  kind.onchange=units
  function refresh(load,part,index){
   const spec=load?.simulation,isSupply=spec?.model==='dc-supply'&&spec.provenance==='User-configured virtual instrument'
   const eligible=part?.type!=='board'&&part?.pads?.length===2&&!part.pads.some(p=>p.locked)&&(!spec||['resistor','capacitor'].includes(spec.model))
   editor.hidden=!isSupply&&!eligible
   if(editor.hidden){selected=-1;return}
   selected=index;mode=isSupply?'supply':'passive'
   get('idealModelNote').textContent=isSupply?'Virtual instrument settings used by the connected circuit.':'Declare an ideal model for this two-terminal part. Enter the value from your actual component or design.'
   get('idealKindLabel').hidden=isSupply;get('idealLimitLabel').hidden=!isSupply
   kind.value=isSupply?'none':spec?.model||'none'
   value.value=isSupply?spec.voltageV:spec?.resistanceOhm??spec?.capacitanceF??''
   if(isSupply)get('idealSupplyLimit').value=spec.currentLimitA
   status.textContent='';units()
  }
  get('idealModelSave').onclick=()=>{
   const api=root.CircuitMindStudio,n=value.value===''?NaN:Number(value.value)
   const ok=mode==='supply'?api?.setVirtualSupply(selected,n,Number(get('idealSupplyLimit').value)):api?.setIdealPassive(selected,kind.value,n)
   status.textContent=ok?'Model saved.':'Enter a valid positive value for this model.'
  }
  supply.querySelector('button').onclick=()=>{
   const voltage=Number(get('virtualSupplyV').value),limit=Number(get('virtualSupplyA').value)
   if(!Number.isFinite(voltage)||voltage<0||voltage>60||!Number.isFinite(limit)||limit<=0||limit>100){
    supply.querySelector('[role=status]').textContent='Enter 0–60 V and a current limit above 0 A, up to 100 A.';return
   }
   document.querySelector('#nav [data-go="Architect"]')?.click()
   if(!root.CircuitMindStudio?.addVirtualSupply(voltage,limit))supply.querySelector('[role=status]').textContent='Unable to add the virtual instrument.'
  }
  root.CircuitMindIdealModelsUI={refresh}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install()
})(window)
