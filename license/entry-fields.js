let entrySequence=0;
function entryFeedback(group,inputs){
  const note=node('small',undefined,'report-error');note.id='entry-note-'+(++entrySequence);note.hidden=true;group.append(note);
  function mark(message){
    note.textContent=message;note.hidden=!message;
    for(const input of inputs){
      if(message){input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby',note.id);}
      else{input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');}
    }
  }
  for(const input of inputs)input.addEventListener(input.type==='radio'?'change':'input',()=>mark(''));
  return mark;
}
function numericEntry(name,unit='',mode='numeric'){
  const group=node('div',undefined,'entry-field'),label=node('label',name),entry=node('span',undefined,'report-km');
  const input=node('input'),suffix=node('span',unit);input.type='text';input.inputMode=mode;input.autocomplete='off';
  input.id='entry-'+(++entrySequence);label.htmlFor=input.id;input.placeholder=mode==='decimal'?'0.0':mode==='tel'?'輸入號碼':'0';
  entry.append(input,suffix);group.append(label,entry);
  const mark=entryFeedback(group,[input]);
  function digits(){return input.value.normalize('NFKC').trim().replace(',','.');}
  function value(){
    const raw=digits(),pattern=mode==='decimal'?/^(?:\d+(?:\.\d+)?|\.\d+)$/:/^\d+$/;
    return pattern.test(raw)?Number(raw):NaN;
  }
  return {group,input,suffix,digits,value,mark};
}
function directionEntry(name,options){
  const group=node('fieldset',undefined,'entry-field'),choices=node('div',undefined,'report-directions'),id='direction-'+(++entrySequence);
  group.append(node('legend',name),choices);
  const radios=options.map(text=>{
    const label=node('label'),input=node('input');input.type='radio';input.name=id;input.value=text;
    label.append(input,node('span',text));choices.append(label);return input;
  });
  return {group,radios,mark:entryFeedback(group,radios),selected:()=>radios.find(input=>input.checked)};
}
