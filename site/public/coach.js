// The same outlines are used for both hands, with fingertips marked by the active key.
function handSVG(active={}) {
  const tips=[[138,104],[97,31],[67,15],[40,26],[13,53]];
  const hands=['L','R'].map(side=>{
    const marks=tips.map(([x,y],i)=>{
      const id=side+(i+1);
      return active[id]? `<circle cx="${x}" cy="${y}" r="11" fill="#1264cc" stroke="white" stroke-width="3"/><circle cx="${x}" cy="${y}" r="4" fill="white"/>`:'';
    }).join('');
    return `<g transform="${side==='R'?'translate(330 0) scale(-1 1)':'translate(6 0)'}">
      <path fill="#ffdab9" stroke="#975941" stroke-width="2.2" d="M31 178Q31 161 22 150Q10 135 8 110L3 56C2 41 19 38 22 53L29 90Q31 94 31 87L29 28C29 12 49 11 50 27L54 78Q56 83 57 77L56 16C56 0 77 0 78 15L81 78Q83 83 84 76L87 31C88 16 109 16 108 33L106 104Q105 118 114 111L129 97C143 84 157 101 145 114L116 151Q100 164 99 178Z"/>
      <path fill="none" stroke="#db9573" stroke-width="2" stroke-linecap="round" d="M77 143Q80 121 104 112M11 74l9-1M34 55h12M61 45h12M91 56h12M119 116l9 8"/>
      <path fill="#73bde7" stroke="#366e9f" stroke-width="2" d="M25 171Q25 167 31 167H101Q106 167 106 172V189H25Z"/>${marks}</g>`;
  }).join('');
  return `<svg viewBox="0 0 342 190" role="img" aria-label="손가락 위치">${hands}</svg>`;
}

const devices=document.createElement('dialog');
devices.className='devices';
devices.innerHTML='<header><strong>산현냥이의 안내</strong><button data-view="map">화면 지도</button><button data-view="mouse">마우스</button><button data-view="keyboard">키보드</button><button data-view="hands">손가락</button><button aria-label="닫기" id="device-close">✕</button></header><section></section>';
document.body.append(devices);
$('#device-close').onclick=()=>devices.close();
devices.addEventListener('keydown',e=>e.stopPropagation());
const keyNames={'한/영':'Lang1','Ctrl':'ControlLeft','Shift':'ShiftLeft','Alt':'AltLeft','⊞ Win':'MetaLeft'};
function currentCodes(){
  if(GAME.step.lang)return ['Lang1'];
  if(TY?.seq[TY.pos]){
    const next=TY.seq[TY.pos];
    return next.shift?[shiftFor(next.code),next.code]:[next.code];
  }
  return (GAME.step.keys||[]).map(({k})=>keyNames[k]||(/^[A-Z]$/.test(k)?'Key'+k:k));
}
function drawKeyboard(box,codes){
  box.innerHTML=keyboardHTML({noColor:true});
  $$('.k',box).forEach(key=>{
    key.classList.toggle('next',codes.includes(key.dataset.code));
    key.onclick=()=>{
      const board=$('.shortcut-board');
      if(board)return board.press(key.dataset.code);
      if(key.dataset.code==='Lang1'&&GAME.step.lang&&!GAME.done){
        if(devices.open)devices.close();
        langSwitched();
      }else if(GAME.step.lang&&!GAME.done&&!devices.open){
        panelTip('긴 스페이스 바 바로 오른쪽을 살펴봐요.',1800);
      }else if(devices.open){
        $$('.k',box).forEach(k=>k.classList.toggle('next',k===key));
        $('.device-note',devices).textContent=key.innerText.replaceAll('\n',' ')+' 키 · '+(FINGER[CODE_FINGER[key.dataset.code]]?.n||'위치를 확인해 보세요');
      }
    };
  });
}
function mousePart(label){
  return /오른쪽 버튼|우클릭/.test(label)?1:/휠/.test(label)?2:0;
}
function mouseDiagram(mode){
  return `<svg class="mouse-art" data-mode="${mode}" viewBox="0 0 164 246" role="img" aria-label="마우스의 왼쪽 버튼, 오른쪽 버튼과 휠"><rect x="6" y="6" width="152" height="234" rx="75" fill="#dae4f0" stroke="#536683" stroke-width="4"/>
    <path class="mouse-left" d="M8 108V80A74 74 0 0 1 80 7V108Z"/><path class="mouse-right" d="M156 108V80A74 74 0 0 0 84 7V108Z"/><rect class="mouse-wheel" x="70" y="36" width="24" height="49" rx="12" stroke="#536683" stroke-width="3"/><path d="M75 50h14m-14 9h14m-14 9h14" stroke="#536683" stroke-width="3" fill="none"/></svg>`;
}
function deviceView(view){
  const box=$('section',devices), keys=GAME.step.keys||[];
  $$('[data-view]',devices).forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
  if(view==='map'){
    box.innerHTML=`<div class="map-preview">
      <div class="map-desk"><div>${nodeIcon({id:'trash',type:'folder'},44)} 휴지통</div>
      <div><b>바탕 화면</b><br>앱과 파일을 놓는 공간이에요.<br>작은 그림 하나하나를 <b>아이콘</b>이라고 해요.</div></div>
      <div class="map-bar"><span>${TB_ICONS.start} 시작</span><span>${TB_ICONS.explorer} 파일 탐색기</span><span>가　오전 9:00</span></div>
    </div><p>맨 아래 긴 줄은 <b>작업 표시줄</b>이에요. 시작에서 앱을 찾고, 파일 탐색기에서 파일을 찾아요.<br>오른쪽에서는 입력 언어와 시간을 확인해요.</p>`;
  }else if(view==='keyboard'){
    box.innerHTML='<div class="device-board"></div><p class="device-note">한/영 키는 스페이스 바 바로 오른쪽에 있어요. 노트북에 따라 오른쪽 Alt에 함께 표시돼요.</p>';
    const codes=currentCodes();
    if(codes.length) $('.device-note',box).textContent='이번 동작에 쓰는 키를 노란색으로 표시했어요.';
    drawKeyboard($('.device-board',box),codes.some(c=>!c.includes('🖱'))?codes:['Lang1']);
    $('.shortcut-board')?.paint();
  }else if(view==='hands'){
    const active=Object.fromEntries(keys.filter(k=>k.f).map(k=>[k.f,k.k]));
    if(TY)for(const code of currentCodes())active[CODE_FINGER[code]]=TY.seq[TY.pos]?.label;
    if(!Object.keys(active).length)Object.assign(active,{L2:'F',R2:'J'});
    box.innerHTML=`<div class="hands">${handSVG(active)}</div><p>${Object.entries(active).map(([id,k])=>esc(FINGER[id]?.n+' · '+k)).join('　')}</p>`;
  }else{
    const label=keys.find(k=>k.k.includes('🖱'))?.k||GAME.step.text||'';
    const mode=mousePart(label);
    box.innerHTML=`<div class="mouse-layout">${mouseDiagram(mode)}<div>${['왼쪽 버튼 · 검지','오른쪽 버튼 · 중지','가운데 휠 · 검지'].map((t,i)=>`<button data-part="${i}">${t}</button>`).join('')}<p></p></div></div>`;
    const diagram=$('.mouse-art',box);
    $$('button',box).forEach((b,i)=>b.onclick=()=>{
      diagram.dataset.mode=i;
      $$('button',box).forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j));
      $('p',box).textContent=['한 번 누르면 선택, 빠르게 두 번 누르면 열기예요. 누른 채 움직이면 끌기예요.','한 번 누르면 그 자리에서 할 수 있는 작업 메뉴가 열려요.','위아래로 굴려 화면을 움직여요. Ctrl과 함께 쓰면 확대하거나 축소해요.'][i];
    });
    $$('button',box)[mode].click();
  }
  if(!devices.open)devices.showModal();
}
$$('[data-view]',devices).forEach(b=>b.onclick=()=>deviceView(b.dataset.view));
const controls=document.createElement('div');
controls.className='tools';
for(const [id,name] of Object.entries({map:'화면 지도',mouse:'마우스',keyboard:'키보드',hands:'손가락'})){
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>deviceView(id);controls.append(b);
}
$('#topbar').insertBefore(controls,$('#topbar [data-act=sheet]'));

const originalButtons=renderButtons;
renderButtons=function(){
  originalButtons();
  const step=GAME.step;
  if(!step)return;
  $('#p-lvl').textContent=step.review?'복습 문제':step.lv==='guide'?'따라하기':'도전 미션';
  const showInfo=()=>{
    const modal=gmodal(`<h3>산현냥이의 도움말</h3>${$$('#p-extra>.info').map(n=>n.outerHTML).join('')}<div class="row"><button class="pbtn main" data-m="ok">실습으로 돌아가기</button></div>`);
    $('[data-m=ok]',modal).focus();
  };
  const hint=$('#b-hint');
  if(hint){const reveal=hint.onclick;hint.onclick=()=>{reveal();if($('#p-extra>.info'))showInfo();};}
  if($('#p-extra>.info')){
    const b=document.createElement('button');b.className='pbtn';b.textContent='도움말';b.onclick=showInfo;$('#p-btns').append(b);
  }
};
const language=STAGES[3].steps.find(s=>s.lang);
delete language.todo;
language.title='한/영 키 찾기';
language.text='스페이스 바 바로 오른쪽의 <b>한/영</b> 키를 눌러 가 → A로 바꿔 봐요. 화면의 노란 키도 눌러 볼 수 있어요.';
language.setup=()=>{
  $('#ime').textContent='가';
  const board=document.createElement('div');board.className='language-board';
  board.innerHTML='<strong>한글에서 영어로　가 → A</strong><div></div><b>↑ 한/영</b><small>오른쪽 Alt 키에 한/영이 함께 적힌 노트북도 있어요.</small>';
  $('#overlay').append(board);
  drawKeyboard($('div',board),['Lang1']);
};
language.learn='오른쪽 아래 <b>가 → A</b>가 보이나요? 이제 영어가 입력돼요. 한/영 키를 다시 누르면 한글로 돌아와요.';
const baseStep=startStep;
startStep=function(){
  $$('.language-board,.shortcut-board,.capture-mask').forEach(el=>el.remove());
  document.querySelectorAll('[data-result-note]').forEach(el=>el.removeAttribute('data-result-note'));
  baseStep();
  const desktop=GAME.stage.id==='lab-screen'&&!GAME.step.review;
  $('#screen').classList.toggle('tour',desktop&&GAME.si===0);
  $('#screen').classList.toggle('find-folder',desktop&&GAME.si===1);
  if(GAME.step.lang)$('#ime').textContent='가';
  if(GAME.step.virtualKeys)shortcutBoard(GAME.step);
};

// System shortcuts are intercepted by the host OS. Practice them inside the desktop.
const shortcuts=STAGES[1].steps.filter(s=>s.os);
shortcuts.forEach((step,index)=>{
  delete step.os;delete step.todo;delete step.wantImage;
  step.virtualKeys=true;
  step.title=['바탕 화면 보기','열린 창 전환','화면 일부 캡처'][index];
  step.text=['바탕 화면을 보려면 <b>⊞ → D</b>를 눌러요.','다른 창으로 바꾸려면 <b>Alt → Tab</b>을 눌러요.','<b>⊞ → Shift → S</b>를 누르고 바탕 화면에서 원하는 부분을 드래그하세요.'][index]+' 산현냥이 아래의 <b>노란 키</b>를 클릭하세요. 큰 자판은 오른쪽 아래 <b>키보드 보기</b>로 열어요.';
  step.setup=()=>{closeAllWins();openNode('prac');if(index===1)openExplorer('docs');};
  step.on=t=>t==='virtual-shortcut';
  step.learn=['열린 창을 한꺼번에 숨겼어요. 같은 조합을 다시 누르면 창이 돌아와요.','파일 탐색기에서 메모장으로 전환했어요.','선택한 영역을 확인해 보세요. 실제 윈도우에서는 캡처한 내용을 Ctrl+V로 붙여넣어요.'][index];
});
function shortcutBoard(step){
  const board=document.createElement('div');board.className='shortcut-board';
  $('#overlay').append(board);
  const codes=currentCodes();
  let pos=0;
  const labels=step.keys.map(k=>k.k);
  const caps=$$('#p-keys .cap').map((el,i)=>{
    const b=document.createElement('button');
    b.className='cap shortcut-key';b.textContent=labels[i];
    b.onclick=()=>press(codes[i]);el.replaceWith(b);
    return b;
  });
  function paint(){
    caps.forEach((b,i)=>{
      b.classList.toggle('chosen',i<pos);
      b.classList.toggle('next',i===pos);
      b.textContent=(i<pos?'✓ ':'')+labels[i];
    });
    $$('.shortcut-board .k,.device-board .k').forEach(key=>{
      const i=codes.indexOf(key.dataset.code);
      key.classList.toggle('chosen',i>=0&&i<pos);
      key.classList.toggle('next',i===pos);
    });
    const note=$('.device-note',devices);
    if(note)note.textContent='다음 키 · '+labels[pos];
  }
  function press(code){
    if(!board.isConnected||GAME.done||WM.modal)return;
    if(code!==codes[pos]){
      panelTip('노란색 <b>'+labels[pos]+'</b> 키를 눌러 봐요.',1800);
      return;
    }
    $('#p-tip').style.display='none';
    pos++;
    paint();
    if(pos<codes.length)return;
    if(devices.open)devices.close();
    board.remove();
    if(codes.includes('KeyD'))WM.wins.forEach(minWin);
    else if(codes.includes('Tab'))focusWin(winByFile('prac'));
    else return captureArea();
    emit('virtual-shortcut');
  }
  board.press=press;
  board.paint=paint;
  drawKeyboard(board,codes);
  const layout=$('.kb',board),toggle=document.createElement('button');
  toggle.className='show-board';
  layout.hidden=true;
  toggle.textContent='⌨ 키보드 보기';
  toggle.setAttribute('aria-expanded','false');
  toggle.onclick=()=>{
    layout.hidden=!layout.hidden;
    toggle.textContent=layout.hidden?'⌨ 키보드 보기':'키보드 닫기 ✕';
    toggle.setAttribute('aria-expanded',String(!layout.hidden));
  };
  board.append(toggle);
  paint();
}
document.addEventListener('keydown',e=>{
  const board=$('.shortcut-board');
  if(!board||e.repeat||WM.modal||devices.open)return;
  const code=e.code.replace(/^(Meta|Alt|Shift)Right$/,'$1Left');
  if(!currentCodes().includes(code))return;
  e.preventDefault();e.stopImmediatePropagation();
  board.press(code);
},true);
function captureArea(){
  const mask=document.createElement('div');mask.className='capture-mask';
  mask.innerHTML='<span>장소와 준비물 두 줄을 드래그하세요</span><div></div>';
  $('#overlay').append(mask);
  const rect=$('div',mask);
  mask.onpointerdown=e=>{
    const startX=e.clientX,startY=e.clientY,b=mask.getBoundingClientRect();
    rect.style.width=rect.style.height='0';
    mask.setPointerCapture(e.pointerId);
    mask.onpointermove=m=>{
      const x=Math.max(b.left,Math.min(m.clientX,b.right)),y=Math.max(b.top,Math.min(m.clientY,b.bottom));
      Object.assign(rect.style,{left:Math.min(x,startX)-b.left+'px',top:Math.min(y,startY)-b.top+'px',width:Math.abs(x-startX)+'px',height:Math.abs(y-startY)+'px'});
    };
    mask.onpointerup=()=>{
      mask.onpointermove=null;
      if(!cropNotice(rect.getBoundingClientRect())){rect.style.width=rect.style.height='0';return;}
      mask.onpointerdown=null;mask.onpointerup=null;emit('virtual-shortcut');
    };
  };
}

function showResultNote(type,data){
  const note=(el,text)=>{if(el)el.dataset.resultNote=text;};
  switch(type){
    case 'save':
      note(data.win?.el?.querySelector('.titlebar'),'저장됨 · * 표시가 사라졌어요');
      break;
    case 'lang':
      note($('#ime'),'가 → A');
      break;
    case 'select':
      note($('#dicons .ditem.sel'),'선택됨');
      break;
    case 'min':
      note($('#tb-center [data-tb="'+data.app+'"]'),'창이 여기로 숨었어요');
      break;
    case 'open':case 'open-win':case 'restore':case 'max':
      note((data.win||WM.active)?.el.querySelector('.titlebar'),type==='max'?'최대화됨':type==='restore'?'다시 열린 창':'새로 열린 창');
      break;
  }
}
