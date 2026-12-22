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
  const practiceKeys={delete:['Delete'],escape:['Escape'],home:['Home'],end:['End'],fn:['Fn'],arrow:['ArrowRight'],address:['ShiftLeft','Digit2'],symbols:['ShiftLeft','Digit1','Digit2','Digit3','Digit5'],brackets:['ShiftLeft','Digit9','Digit0','Minus','Slash'],capital:['ShiftLeft','KeyC','Space'],newline:['Enter'],caps:['CapsLock'],tab:['Tab'],lang:['Lang1'],shift:['ShiftLeft'],backspace:['Backspace'],undo:['ControlLeft','KeyZ']};
  if(practiceKeys[GAME.step.id])return practiceKeys[GAME.step.id];
  if(GAME.step.lang)return ['Lang1'];
  if(TY?.seq[TY.pos]){
    const next=TY.seq[TY.pos];
    return next.shift?[shiftFor(next.code),next.code]:[next.code];
  }
  return (GAME.step.keys||[]).map(({k})=>keyNames[k]||(/^[A-Z]$/.test(k)?'Key'+k:k));
}
const keyHelp={
 Lang1:'한글과 영어를 전환해요. 스페이스 오른쪽 Alt와 함께 표시되기도 해요.',
 Space:'낱말 사이를 한 칸 띄워요.',Enter:'글을 쓸 때 줄을 바꾸고, 이름을 바꾼 뒤에는 확정해요.',
 Backspace:'커서 왼쪽 글자를 지워요.',Delete:'커서 오른쪽 글자 또는 선택한 파일을 지워요.',
 Tab:'다음 입력 칸으로 가요. Shift와 함께 누르면 이전 칸으로 돌아가요.',
 Escape:'열린 메뉴를 닫거나 하던 동작을 취소해요.',
 Shift:'누른 채 영어를 치면 대문자, 숫자 2를 치면 @가 나와요.',
 CapsLock:'영어 대문자 입력을 켜거나 꺼요.',Control:'다른 키와 함께 써요. Ctrl+C는 복사, Ctrl+V는 붙여넣기예요.',
 Alt:'다른 키와 함께 써요. Alt+Tab으로 열린 창을 바꿔요.',Meta:'윈도우 키예요. 시작 메뉴를 열고, D와 함께 누르면 바탕 화면을 봐요.',
 Home:'현재 줄 맨 앞으로 가요.',End:'현재 줄 맨 뒤로 가요.',Fn:'노트북에서 밝기나 소리 그림이 있는 키와 함께 써요. 위치는 기종마다 달라요.',
 F5:'Chrome에서 지금 보고 있는 페이지를 다시 불러와요. 작성 중인 내용은 먼저 저장해요.',
 Arrow:'화살표 방향으로 커서나 선택 위치를 옮겨요.'
};
function drawKeyboard(box,codes){
  box.innerHTML=keyboardHTML({noColor:true});
  if(box.classList.contains('device-board')){
    const extra=document.createElement('div');
    extra.className='key-extras';
    for(const [code,name] of Object.entries({Escape:'Esc',F5:'F5',Delete:'Delete',Home:'Home',End:'End',Fn:'Fn',ArrowLeft:'←',ArrowUp:'↑',ArrowDown:'↓',ArrowRight:'→'})){
      const b=document.createElement('button');b.dataset.code=code;b.textContent=name;extra.append(b);
    }
    box.prepend(extra);
  }
  $$('[data-code]',box).forEach(key=>{
    key.classList.toggle('next',codes.includes(key.dataset.code));
    key.onclick=()=>{
      const board=$('.shortcut-board');
      if(board&&!devices.open)return board.press(key.dataset.code);
      if(!devices.open&&key.dataset.code==='Lang1'&&GAME.step.lang&&!GAME.done){
        if(devices.open)devices.close();
        langSwitched();
      }else if(GAME.step.lang&&!GAME.done&&!devices.open){
        panelTip('긴 스페이스 바 바로 오른쪽을 살펴봐요.',1800);
      }else if(devices.open){
        $$('[data-code]',box).forEach(k=>k.classList.toggle('next',k===key));
        const code=key.dataset.code,help=keyHelp[code]||keyHelp[code.replace(/(Left|Right|Up|Down)$/,'')];
        $('.device-note',devices).textContent=key.innerText.replaceAll('\n',' ')+' 키 · '+(help||FINGER[CODE_FINGER[code]]?.n||'위치를 확인해 보세요');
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
    </div><p>맨 아래 긴 줄은 <b>작업 표시줄</b>이에요. 시작에서 앱을 찾고, 파일 탐색기에서 파일을 찾아요.<br>오른쪽에서는 입력 언어와 시간을 확인해요.<br>창 위의 제목 표시줄을 끌면 창이 움직여요. 메뉴는 실행할 수 있는 기능의 목록이에요.</p>`;
  }else if(view==='keyboard'){
    box.innerHTML='<div class="device-board"></div><p class="device-note">키를 눌러 쓰임을 확인해요. 위쪽에 따로 모은 키는 노트북마다 위치가 달라요.</p>';
    const codes=currentCodes();
    if(codes.length) $('.device-note',box).textContent='노란 키가 이번에 쓸 키예요. 키를 누르면 설명이 나와요.';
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
  $('.shortcut-board')?.dispose?.();
  $$('.language-board,.shortcut-board').forEach(el=>el.remove());
  document.querySelectorAll('[data-result-note]').forEach(el=>el.removeAttribute('data-result-note'));
  baseStep();
  const desktop=GAME.stage.id==='lab-screen'&&!GAME.step.review&&!GAME.step.independent;
  $('#screen').classList.toggle('tour',desktop&&(GAME.step.originalIndex??GAME.si)===0);
  $('#screen').classList.toggle('find-folder',desktop&&(GAME.step.originalIndex??GAME.si)===1);
  if(GAME.step.lang)$('#ime').textContent='가';
  if(GAME.step.os)shortcutBoard(GAME.step);
};

// Windows may withhold the final key. Require a recent matching modifier
// and a real browser focus round trip, never an iframe-only focus change.
function shortcutAttempt(kind){
  let armed=null,away=null,hidden=false,snipPending=false;
  const reset=()=>{armed=away=null;hidden=snipPending=false;};
  return {
    reset,
    key(e,now){
      if(!e.isTrusted||e.repeat||away!==null)return;
      const alt=kind==='Tab',shift=kind==='KeyS';
      const modifier=/^(Alt|Meta|Shift)(Left|Right)$/.test(e.code);
      if(e.ctrlKey||!!e.altKey!==alt||!!e.metaKey!==!alt||!!e.shiftKey!==shift||
         (!modifier&&e.code!==kind)){reset();return;}
      if(modifier)armed=now;
    },
    release(e){
      if(away!==null)return;
      // The snipping overlay may take focus after Windows releases all three keys.
      if(kind==='KeyS'&&armed!==null&&e?.isTrusted&&e.code==='KeyS'&&e.metaKey&&e.shiftKey)snipPending=true;
      if(!snipPending||!e||e.type==='pointerdown')reset();
    },
    hide(){if(armed!==null)hidden=true;},
    leave(now){
      if(armed!==null&&away===null&&now-armed<=4000)away=now;
    },
    resume(now){
      if(away===null)return false;
      const visibleAgain=kind!=='KeyD'||hidden;
      if(now-away>120000||now-away<100){reset();return false;}
      reset();return visibleAgain;
    },
    get waiting(){return away!==null;}
  };
}
const shortcuts=STAGES[1].steps.filter(s=>s.os);
shortcuts.forEach((step,index)=>{
  delete step.todo;delete step.wantImage;
  step.title=['바탕 화면 보기','열린 창 전환','화면 일부 캡처'][index];
  step.text=[
    '실제 키보드에서 <b>⊞ 윈도우 키</b>를 누른 채 <b>D</b>를 눌러요. 바탕 화면이 보이면 손을 떼고 <b>⊞ + D</b>를 다시 눌러 돌아오세요.',
    '다른 창이 없다면 <b>⊞ + E</b>로 탐색기를 열고 크롬으로 돌아와요. <b>Alt</b>를 누른 채 <b>Tab</b>을 누르고 두 키를 놓아요. 다른 창에서 <b>Alt + Tab</b>으로 돌아오세요.',
    '실제 키보드에서 <b>⊞ + Shift + S</b>를 눌러요. 초록색 두 줄만 드래그한 뒤 이 화면을 클릭하고 <b>Ctrl + V</b>로 확인해요. 이름은 빼 주세요.'
  ][index];
  step.setup=()=>{closeAllWins();openNode('prac');if(index===1)openExplorer('docs');};
  step.on=t=>t==='shortcut-return';
  step.learn=['바탕 화면을 보고 돌아왔어요! ⊞ + D를 다시 누르면 숨긴 창이 돌아와요.','다른 창으로 갔다 돌아왔어요! Alt를 누른 채 Tab을 여러 번 눌러 창을 고를 수 있어요.'][index];
});
function shortcutBoard(step){
  const board=document.createElement('div');board.className='shortcut-board';
  $('#overlay').append(board);
  const codes=currentCodes(),kind=codes.at(-1),attempt=shortcutAttempt(kind);
  const controller=new AbortController(),signal=controller.signal;
  board.dispose=()=>controller.abort();
  const host=window.parent;
  const active=()=>!signal.aborted&&board.isConnected&&!GAME.done&&!WM.modal&&!devices.open;
  const tip=()=>panelTip('화면의 키는 위치 안내예요. 노트북 키보드로 눌러 주세요.',2500);
  board.press=tip;
  $$('#p-keys .cap').forEach(el=>{el.classList.add('shortcut-key','next');el.onclick=tip;});
  board.paint=()=>{
    const note=$('.device-note',devices);
    if(note)note.textContent='노란 키 위치를 확인한 뒤 도움말을 닫고 실제 키보드로 눌러요.';
  };
  let captureReady=false;
  const resume=()=>{
    if(!active()||document.hidden||!host.document.hasFocus())return;
    if(!attempt.waiting)return;
    if(!attempt.resume(Date.now())){
      panelTip('창 전환을 확인하지 못했어요. 실습 화면을 클릭하고 단축키를 다시 눌러 보세요.');
      return;
    }
    if(kind==='KeyS'){
      captureReady=true;
      panelTip('초록색 두 줄을 캡처했다면 여기에서 <b>Ctrl + V</b>를 눌러요.',5000);
    }else finish();
  };
  function finish(){
    $('#p-tip').style.display='none';
    board.dispose();board.remove();emit('shortcut-return');
  }
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal,capture:true});
  for(const target of new Set([document,host.document])){
    listen(target,'keydown',e=>{
      if(!active())return;
      if(kind==='KeyS'&&e.metaKey&&e.shiftKey)captureReady=false;
      attempt.key(e,Date.now());
    });
    listen(target,'keyup',e=>attempt.release(e));
    listen(target,'pointerdown',e=>attempt.release(e));
  }
  listen(window,'pagehide',()=>{board.dispose();board.remove();});
  // Chrome can dispatch focus changes only to the focused training frame.
  // Moving between the sidebar and the frame keeps the parent document focused.
  for(const view of new Set([window,host])){
    listen(view,'blur',e=>{
      if(e.target===view&&active()&&!host.document.hasFocus())attempt.leave(Date.now());
    });
    listen(view,'focus',e=>{if(e.target===view)resume();});
  }
  listen(document,'visibilitychange',()=>{
    if(document.hidden){attempt.hide();attempt.leave(Date.now());}else resume();
  });
  if(kind==='KeyS')listen(window,'paste',async e=>{
    if(!active()||!e.isTrusted)return;
    e.preventDefault();e.stopImmediatePropagation();clearTimeout(PASTE_T);
    if(!captureReady)return panelTip('먼저 ⊞ + Shift + S로 초록색 두 줄을 캡처하세요.');
    const file=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'));
    const ok=file&&await matchesNotice(file);
    if(!active()||!captureReady)return;
    if(!ok)return panelTip('이름을 빼고 초록색 두 줄만 다시 캡처한 뒤 Ctrl + V를 눌러요.');
    LAB.state.snip=null;snipImage();finish();
  });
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
