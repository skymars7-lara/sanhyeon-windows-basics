// The same operation is graded in guided practice, reviews and the repair desk.
const workshop=[];
function lesson(unit,id,title,text,hint,learn,setup,on){
  const step={unit,id,title,text,hint,learn,setup,on,lv:'real',allowHint:true,independent:true};
  workshop.push(step);
  return step;
}
function station(unit,id,title,text,hint,learn,build){
  return lesson(unit,id,title,text,hint,learn,()=>{
    closeAllWins();
    const w=openWin('workshop',{max:true,caption:title});
    const root=w.body.firstElementChild;
    const done=()=>{if(root.isConnected)emit('workshop',{id});};
    build(root,done);
    const app=root.querySelector('.file-list')?'explorer':root.querySelector('.mini-browser,.avatar')?'chrome':root.querySelector('textarea')?'notepad':'';
    if(app){
      w.taskApp=app;renderTaskbar();
      const label={explorer:'문서 - 파일 탐색기',chrome:'Google Chrome',notepad:'연습 메모 - 메모장'}[app];
      const bar=w.el.querySelector('.titlebar');
      const icon=bar.querySelector('svg');
      if(icon)icon.outerHTML=TB_ICONS[app];
      $('.tt',bar).textContent=label+' · 가상 실습';
    }
  },(type,d)=>type==='workshop'&&d.id===id);
}
APP.workshop={icon:'notepad',title:w=>w.caption+'  ·  가상 실습',mount(w){
  w.body.innerHTML='<div class="workshop"></div>';
}};
function settings(tab,values){
  closeAllWins();
  Object.assign(LAB.state,values);
  const w=openWin('settings',{max:true});
  w.settingsTab=tab;
  LAB.renderSettings(w);
}
const boot=lesson(5,'boot','노트북 켜기','가상 노트북의 전원을 켜고 바탕 화면이 나올 때까지 기다려요.','화면 속 전원 켜기를 한 번 눌러요.','전원을 켜고 운영체제가 준비되는 과정을 부팅이라고 해요. 이 노트북은 윈도우 암호가 없어요.',()=>{
  closeAllWins();LAB.state.powered=false;openWin('power',{max:true});
},labAction('power-on'));

function laptop(r,id='parts'){
  const rows=['Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Del Home End ⏻',
    '~ 1 2 3 4 5 6 7 8 9 0 - = Back Num / × −','Tab Q W E R T Y U I O P [ ] ₩ 7 8 9 +',
    'Caps A S D F G H J K L ; ” Enter 4 5 6 +','Shift Z X C V B N M , . ? Shift ↑ 1 2 3 ↵',
    'Ctrl Fn ⊞ Alt 한자 Space 한/영 Ctrl ← ↓ → 0 . ↵'];
  const keys=rows.map(row=>'<span>'+row.split(' ').map(k=>'<i style="flex:'+(k==='Space'?6:k.length>3?1.8:1)+'">'+(k==='Space'?'':k)+'</i>').join('')+'</span>').join('');
  r.innerHTML=`<div class="book-view ${id==='parts'?'front-only':''}">
    <div class="laptop">
      <div class="lid"><button data-part="screen" aria-label="화면"><span class="book-status">▰ 18%</span></button><b>SAMSUNG</b></div>
      <div class="deck"><button data-part="keys" aria-label="키보드">${keys}</button>
        <div data-part="pad" aria-hidden="true"></div></div>
    </div></div>
    ${id==='parts'?'':sides(GAME.step.review)}
    <output class="book-out" aria-live="polite"></output>`;
  if(id==='parts'&&!GAME.step.review)$('output',r).textContent='화면 → 키보드';
}
function sides(test){
  const labels={c:'USB-C',a:'USB-A',audio:'이어폰',sd:'microSD',lan:'랜 포트',hdmi:'HDMI'};
  let number=0;
  const side=(name,ids)=>'<section><b>'+name+' 옆면</b><div class="edge-view">'+ids.map(id=>{
    const shape=ports.find(p=>p[0]===id)[4];
    const part=id==='c'?'charge':id==='a'?'usb':id;
    return `<button data-port="${id}" data-part="${part}" title="${test?'단자 '+(++number):labels[id]}"><svg viewBox="0 0 100 40" aria-hidden="true">${shape}</svg><span>${test?number:labels[id]}</span></button>`;
  }).join('')+'</div></section>';
  return '<div class="side-pair">'+side('왼쪽',['c','lan','hdmi','a','c'])+side('오른쪽',['sd','audio','a'])+'</div>';
}
station(5,'parts','노트북 탐색','노트북 그림에서 화면과 키보드를 차례로 눌러요.','위쪽 화면 → 글자 키','화면으로 내용을 보고 키보드로 글자를 입력해요.',(r,done)=>{
  laptop(r);
  const steps=GAME.step.exam?['keys','screen']:['screen','keys'];
  r.onclick=e=>{
    if(e.target.closest('button')?.dataset.part!==steps[0])return;
    e.target.closest('button').disabled=true;
    steps.shift();
    $('output',r).textContent=steps.length?(steps[0]==='keys'?'다음은 키보드예요.':'다음은 화면이에요.'):'두 곳을 찾았어요.';
    if(!steps.length)done();
  };
});
for(const [id,title,goal,hint,learn] of [
 ['charge','배터리가 18%예요','배터리 잔량을 보고 노트북 옆면에 충전기를 연결하세요.','충전기를 선택하고 왼쪽 옆면의 둥글고 납작한 USB-C 단자를 눌러요.','USB-C로 충전 중이에요. 화면의 번개 표시를 확인해요.'],
 ['usb','마우스 연결하기','유선 마우스를 알맞은 단자에 연결하세요.','마우스를 고르고 양쪽 옆면 중 한 곳의 직사각형 USB-A 단자를 눌러요.','모양과 방향을 맞춰요. 들어가지 않을 때는 억지로 밀지 마세요.'],
])station(5,id,title,goal,hint,learn,(r,done)=>{
  laptop(r,id);
  const out=$('output',r);
    out.innerHTML='<button>충전기</button> <button>유선 마우스</button>';
    const plugs=$$('button',out);
    plugs.forEach(b=>b.onclick=()=>plugs.forEach(p=>p.classList.toggle('connected',p===b)));
    for(const port of $$('[data-port]',r))port.onclick=()=>{
      if(GAME.done)return;
      if(id!==port.dataset.part||!plugs[id==='charge'?0:1].classList.contains('connected'))return panelTip('연결할 기기와 단자 모양을 확인해요.');
      port.classList.add('connected');
      $('.book-status',r).textContent=id==='charge'?'⚡ 18% 충전 중':'마우스 연결됨';done();
    };
});
// Front views of the sockets. The positions vary across laptop models.
const ports=[
 ['c','USB-C (C타입)','노트북에 C타입 충전기 연결','끝이 둥근 타원형이에요. 위아래 구분이 없어요. 이 노트북은 USB-C로 충전해요.','<rect x="20" y="8" width="60" height="24" rx="12"/><path d="M33 20H67"/>'],
 ['a','USB-A (일반 USB)','납작한 직사각형 플러그가 달린 마우스 연결','네모난 구멍 안에 판이 한쪽에 있어요. 방향을 맞추고 억지로 밀지 않아요.','<rect x="16" y="5" width="68" height="30" rx="2"/><path stroke-width="7" d="M21 13H79"/>'],
 ['audio','이어폰 단자','둥근 3.5mm 이어폰 연결','동그란 구멍이에요. 이어폰을 꽂고 소리를 작게 맞춘 뒤 들어요.','<circle cx="50" cy="20" r="17"/><circle cx="50" cy="20" r="11" stroke="#65788f"/>'],
 ['sd','microSD 카드 슬롯','작은 microSD 메모리 카드에서 사진 읽기','얇고 긴 틈이에요. 카드 방향 표시를 보고 넣고, 파일을 옮기는 중에는 빼지 않아요.','<rect x="10" y="15" width="80" height="10" rx="2"/><path d="M37 8H63"/>'],
 ['hdmi','HDMI 단자','HDMI 케이블로 교실 TV에 영상과 소리 보내기','아래 두 모서리가 비스듬해요. 화면과 소리를 함께 보낼 수 있어요.','<path d="M10 5H90V24L79 35H21L10 24Z"/><path d="M23 18H77"/>'],
 ['lan','랜 포트 (RJ-45)','랜선으로 유선 인터넷 연결','걸쇠가 들어가는 홈이 있어요. 랜선을 뺄 때는 걸쇠를 살짝 눌러요.','<path d="M20 3H80V29H63V37H37V29H20Z"/><path stroke="#ffd366" d="M29 6v8m6-8v8m6-8v8m6-8v8m6-8v8m6-8v8m6-8v8m6-8v8"/>']
];
station(5,'ports','노트북 옆면의 단자 6종','단자는 기기를 꽂는 곳이에요. 위에 나온 기기에 맞는 단자를 하나씩 눌러 보세요.','단자 위치는 노트북마다 달라요. 모양을 살펴보세요.','여섯 가지 연결 성공! 실제로 꽂을 때는 모양과 방향을 확인해요.',(r,done)=>{
 const test=GAME.step.review,order=test?shuffle(ports):ports;
 let i=0;
 r.innerHTML='<strong class="plug-task"></strong>'+sides(test)+'<p class="plug-tip" role="status"></p>';
 const task=$('.plug-task',r),tip=$('.plug-tip',r);
 function ask(){
   const [id,name,goal,how]=order[i];
   task.dataset.target=id;
   task.textContent=(i+1)+' / 6 · '+goal;
   tip.textContent=test?'맞는 단자의 모양을 찾아보세요.':name+' · '+how;
 }
 for(const b of $$('[data-port]',r)){
   const [id,name,,how]=ports.find(p=>p[0]===b.dataset.port);
   b.onclick=()=>{
     if(id!==order[i][0]){tip.textContent=name+' · '+how+' 다시 찾아보세요.';return;}
     $$('[data-port='+id+']',r).forEach(p=>{p.disabled=true;$('span',p).textContent='✓';});
     if(++i===ports.length){task.textContent='6 / 6 · 연결 완료';tip.textContent=how;done();}
     else ask();
   };

 }
 ask();
});
function brightnessLesson(unit,id){
  lesson(unit,id,'화면 밝기 조절','가상 화면을 한 번 더 어둡게 한 다음 밝기를 100%까지 올려요.','아래 자판의 Fn을 켜고 F2로 낮춘 뒤 F3을 여러 번 눌러요. 실제 삼성 노트북에서는 Fn을 누른 채 조절해요.','Fn + F2는 어둡게, Fn + F3은 밝게 해요.',()=>{
    closeAllWins();
    const r=document.createElement('div');
    r.className='dim-exercise';$('#overlay').append(r);
    const done=()=>emit('brightness-complete');
    const rows=[['Esc',...Array.from({length:12},(_,i)=>'F'+(i+1)),'Del'].map(k=>[k,k]),...KB_ROWS.map(row=>row.slice())];
    rows.at(-1).splice(1,0,['Fn','Fn']);
    const board=rows.map(row=>'<div>'+row.map(([code,key,ko,w])=>{
      const hot=['Fn','F2','F3'].includes(code);
      return '<button style="flex:'+(w||1)+'" '+(hot?'data-hot="'+code+'"':'disabled')+'>'+key+(code==='F2'?' ☀−':code==='F3'?' ☀+':ko?' '+ko:'')+'</button>';
    }).join('')+'</div>').join('');
    r.innerHTML='<div class="dim-preview"></div><output></output><div class="fn-board">'+board+'</div>';
    const fn=$('[data-hot=Fn]',r);
    let value=50,lowered=false,held=false;
    function paint(){
      $('.dim-preview',r).style.opacity=1-value/100;
      $('output',r).textContent='☀ '+value+'%　·　'+(value===100&&lowered?'완료':!held?'Fn을 눌러요':!lowered?(GAME.step.exam&&id==='fn'?'F2로 30%까지 낮추기':'F2로 밝기 낮추기'):'F3으로 100%까지 올리기');
      fn.setAttribute('aria-pressed',held);
      for(const key of $$('[data-hot]',r))key.classList.toggle('aim',key.dataset.hot===(!held?'Fn':lowered?'F3':'F2'));
    }
    for(const key of $$('[data-hot]',r))key.onclick=()=>{
      if(GAME.done)return;
      if(key===fn)held=!held;
      else if(!held)return panelTip('아래쪽 Fn을 먼저 눌러요.');
      else {
        const down=key.dataset.hot==='F2';
        value=Math.max(10,Math.min(100,value+(down?-10:10)));
        if(down&&(!GAME.step.exam||id!=='fn'||value===30))lowered=true;
      }
      paint();
      if(lowered&&value===100)done();
    };
    paint();
  },t=>t==='brightness-complete');
}
brightnessLesson(5,'light');
function trayPractice(outputTask){
  closeAllWins();
  const state=LAB.state;
  Object.assign(state,{volume:outputTask?50:0,output:outputTask?'헤드폰':'스피커'});
  const tray=$('.sound-tray'),audio=new Audio('volume-cat.wav');
  const panel=document.createElement('div');
  panel.className='quick-sound';panel.hidden=true;
  $('#overlay').append(panel);
  tray.hidden=false;
  tray.dataset.active='yes';
  const play=()=>{
    audio.volume=state.volume/100;audio.currentTime=0;
    audio.play().catch(()=>{if(panel.isConnected)panelTip('확인음을 재생하지 못했어요. Chrome의 소리 권한을 확인해요.');});
  };
  tray.onclick=()=>{
    panel.hidden=false;
    panel.innerHTML='<div class="quick-row"><span>☀</span><div></div></div><label class="quick-row">🔊<input data-lab="volume" type="range" aria-label="음량" min="0" max="100" value="'+state.volume+'"><output>'+state.volume+'%</output></label><button data-play>▷ 확인음 듣기</button>';
    const slider=$('input',panel);
    slider.oninput=()=>{
      state.volume=Number(slider.value);
      audio.volume=state.volume/100;
      $('output',panel).textContent=state.volume+'%';
    };
    slider.onchange=()=>{slider.oninput();if(state.volume)play();if(!outputTask&&(GAME.step.exam?state.volume>=40&&state.volume<=50:state.volume>=30))emit('tray-volume');};
    $('[data-play]',panel).onclick=()=>state.volume?play():panelTip('볼륨 막대를 오른쪽으로 옮겨요.');
    if(outputTask)panelTip('작업 표시줄의 스피커를 마우스 오른쪽 버튼으로 눌러요.');
  };
  tray.oncontextmenu=e=>{
    e.preventDefault();e.stopPropagation();
    panel.hidden=false;
    panel.innerHTML='<div class="sound-context"><span>소리 문제 해결</span><span>⚙　볼륨 믹서 열기</span><button data-lab="sound-settings">⚙　소리 설정</button></div>';
    $('[data-lab=sound-settings]',panel).onclick=()=>{
      panel.hidden=true;
      if(!outputTask)return panelTip('음량 조절은 스피커를 왼쪽 버튼으로 눌러요.');
      settings('sound',{output:'헤드폰',volume:50});
      const select=$('[data-lab=output]',WM.active.body);
      select.onchange=()=>{
        state.output=select.value;
        if(state.output==='스피커'){play();emit('tray-speaker');}
      };
    };
  };
  const outside=e=>{if(!panel.contains(e.target)&&!tray.contains(e.target))panel.hidden=true;};
  document.addEventListener('pointerdown',outside,true);
  tray.dispose=()=>{
    audio.pause();panel.remove();delete tray.dataset.active;
    tray.onclick=tray.oncontextmenu=tray.dispose=null;
    document.removeEventListener('pointerdown',outside,true);
  };
}
lesson(5,'sound','작업 표시줄에서 음량 조절','오른쪽 아래 스피커를 눌러 볼륨을 30 이상으로 올려요.','스피커를 왼쪽 클릭하고 음량 막대를 오른쪽으로 끌었다 놓아요. 확인음은 작게 시작해요.','막대를 놓으면 설정한 크기로 산현냥이 소리가 나요.',()=>trayPractice(false),t=>t==='tray-volume');
lesson(5,'speaker','소리 출력 장치 바꾸기','헤드폰에서 노트북 스피커로 출력을 바꾸세요.','오른쪽 아래 스피커를 오른쪽 클릭 → 소리 설정 → 출력 장치에서 스피커 선택','가상 출력 장치를 바꿨어요. 확인음은 현재 노트북의 실제 출력 장치로 나와요.',()=>trayPractice(true),t=>t==='tray-speaker');
function typingTask(unit,id,title,text,hint,initial,goal,mode=''){
  station(unit,id,title,text,hint,'필요한 부분만 정확하게 조작했어요.',(r,done)=>{
    r.innerHTML='<div class="paper note-paper"><div>파일　　 편집　　 보기</div><label><textarea spellcheck="false"></textarea></label><output>줄 1, 열 1　　　100%　　 Windows (CRLF)　　 UTF-8</output></div>';
    const box=$('textarea',r);
    const [source,target]=GAME.step.exam?examText[id]:[initial,goal];
    box.value=source;
    const status=()=>{const lines=box.value.slice(0,box.selectionStart).split('\n');$('output',r).textContent='줄 '+lines.length+', 열 '+(lines.at(-1).length+1)+'　　　100%　　 Windows (CRLF)　　 UTF-8';};
    box.onkeyup=box.onclick=status;box.addEventListener('input',status);
    const selected=()=>box.value.slice(box.selectionStart,box.selectionEnd).trimEnd();
    if(mode==='select')box.onselect=()=>{if(selected()===target)done();};
    else if(mode==='double')box.ondblclick=()=>{if(selected()===target)done();};
    else if(mode==='shift')box.onkeydown=e=>{if(e.shiftKey&&e.key.startsWith('Arrow'))setTimeout(()=>{if(selected()===target)done();},0);};
    else if(mode==='undo'){
      box.focus();box.select();document.execCommand('insertText',false,'앗!');
      box.oninput=e=>{if(e.inputType==='historyUndo'&&box.value===target)done();};
    }else box.oninput=()=>{if(box.value===target)done();};
  });
}
const phrase='오늘 산현중 발표';
for(const [id,goal,how,mode] of [['char','중','마우스로 한 글자만 끌어 선택해요.','select'],['word','산현중','낱말을 더블클릭해요.','double'],['line',phrase,'처음부터 끝까지 끌거나 Ctrl+A를 눌러요.','select'],['shift','발표','발표 앞을 클릭하고 Shift를 누른 채 →를 두 번 눌러요.','shift']])
 typingTask(0,id,'원하는 글자 선택','<b>'+goal+'</b> 선택하기. '+how,how,phrase,goal,mode);
typingTask(0,'insert','글자 사이에 넣기','학교 앞에 중을 넣어 산현중학교로 바꿔요.','현과 학 사이에 입력 커서를 놓아요.','산현학교','산현중학교');
typingTask(0,'replace','잘못 쓴 학교 이름','초등학교 부분을 중학교로 바꾸세요.','초등학교만 끌어 선택하고 중학교를 입력해요.','나는 산현초등학교 학생입니다.','나는 산현중학교 학생입니다.');
typingTask(0,'blank','빈 줄 지우기','두 줄 사이의 빈 줄만 없애요.','빈 줄을 클릭하고 Backspace를 한 번 눌러요.','첫 줄\n\n둘째 줄','첫 줄\n둘째 줄');
typingTask(0,'undo','글이 사라졌어요','실행 취소로 원래 글을 되살려요.','글자 칸에서 Ctrl+Z를 눌러요.','소중한 발표 자료','소중한 발표 자료','undo');

for(const [id,goal,hint] of [
 ['address',schoolID,'영문으로 바꾸고 @는 Shift+2로 입력해요.'],
 ['symbols','!@#%','Shift를 누르고 1, 2, 3, 5를 차례로 눌러요.'],
 ['brackets','()_?','Shift를 누른 채 9, 0, - 및 / 키를 눌러요.'],
 ['capital','Cat 01','Shift+C로 대문자를 쓰고 스페이스로 한 칸 띄워요.'],
 ['newline','산현중\n1학년','산현중 다음에 Enter로 줄을 바꿔요.']
])typingTask(3,id,'키보드로 입력하기','화면에 보이는 예시만 입력하세요.<br><b>'+goal.replace('\n','<br>')+'</b>',hint,'',goal);
for(const [id,k,initial,pos,result,title,hint] of [
 ['backspace','Backspace','학교교',3,'학교','마지막 글자가 겹쳤어요. 왼쪽 한 글자를 지워요.','Backspace는 커서 왼쪽을 지워요.'],
 ['delete','Delete','산현초중',2,'산현중','커서 오른쪽의 초만 지워요.','Delete는 커서 오른쪽 글자를 지워요.'],
 ['home','Home','산현중',3,'산현중','커서를 줄 맨 앞으로 옮겨요.','Home은 줄의 처음으로 이동해요.'],
 ['end','End','산현중',0,'산현중','커서를 줄 맨 뒤로 옮겨요.','End는 줄의 끝으로 이동해요.'],
 ['arrow','ArrowRight','가나다',1,'가나다','오른쪽으로 한 글자 이동해요.','→ 방향키를 한 번 눌러요.']
])station(3,id,k+' 키',title,hint,hint,(r,done)=>{
  r.innerHTML='<label>커서 위치를 확인하세요<input></label>';
  if(GAME.step.exam){
    const [start,cursor,sequence,answer,end]={
      backspace:['도서관관관',5,['Backspace','Backspace'],'도서관',3],
      delete:['체음악육관',1,['Delete','Delete'],'체육관',1],
      home:['발표 준비',5,['Home','ArrowRight'],'발표 준비',1],
      end:['발표 준비',0,['End','ArrowLeft'],'발표 준비',4],
      arrow:['수업 공지',0,Array(3).fill('ArrowRight'),'수업 공지',3]
    }[id];
    const field=$('input',r);field.value=start;field.focus();field.setSelectionRange(cursor,cursor);
    const recent=[];
    field.onkeyup=e=>{recent.push(e.key);if(recent.slice(-sequence.length).join()===sequence.join()&&field.value===answer&&field.selectionStart===end)done();};
    return;
  }
  const input=$('input',r);input.value=initial;input.focus();input.setSelectionRange(pos,pos);
  input.onkeyup=e=>{if(e.key===k&&input.value===result&&input.selectionStart===({Home:0,End:3,ArrowRight:2}[k]??2))done();};
});
station(3,'tab','다음 입력 칸으로','첫 번째 칸에서 Tab 키로 다음 칸으로 이동해요.','Tab으로 다음 칸, Shift+Tab으로 이전 칸에 갈 수 있어요.','마우스를 쓰지 않고 입력 칸을 이동했어요.',(r,done)=>{
  r.innerHTML='<label>학년<input value="1"></label><label>반<input></label>';
  if(GAME.step.exam){
    r.insertAdjacentHTML('beforeend','<label>번호<input></label>');
    const [a,b,c]=$$('input',r);a.focus();let phase=0;
    r.onkeydown=e=>{if(e.key!=='Tab')return;
      if(e.target===a&&!e.shiftKey)phase=1;
      else if(e.target===b&&!e.shiftKey&&phase===1)phase=2;
      else if(e.target===c&&e.shiftKey&&phase===2)setTimeout(()=>{if(document.activeElement===b)done();},0);
      else phase=0;
    };return;
  }
  const [a,b]=$$('input',r);a.focus();a.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey)setTimeout(()=>{if(document.activeElement===b)done();},0);};
});
lesson(3,'escape','팝업 닫기','메모장 위에 작은 창이 떴어요. Esc를 눌러 인쇄 미리 보기만 닫으세요.','키보드 왼쪽 위 Esc를 찾아요. 뒤에 있던 글은 그대로 남아요.','팝업만 닫혔어요. 메모장과 작성 중인 글은 그대로예요.',()=>{
  closeAllWins();
  const text='산현중학교 1학년\n\n체험학습 준비물\n필기도구, 물, 모자\n\n모이는 곳은 운동장입니다.';
  const w=openWin('notepad',{text,max:true});
  const shade=document.createElement('div');
  shade.className='preview-shade';
  shade.innerHTML='<section role="dialog" aria-modal="true" aria-label="인쇄 미리 보기"><header>인쇄 미리 보기<button aria-label="닫기">×</button></header><article></article><footer>1 / 1쪽<button>취소 (Esc)</button></footer></section>';
  $('article',shade).textContent=text;
  w.el.append(shade);
  const cancel=()=>{shade.remove();w.ta.focus();
    if(GAME.step.exam)w.ta.onselect=()=>{if(w.ta.value.slice(w.ta.selectionStart,w.ta.selectionEnd)==='필기도구, 물, 모자')emit('dismiss-preview');};
    else emit('dismiss-preview');
  };
  shade.onkeydown=e=>{
    if(e.key==='Tab')e.preventDefault();
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel();}
  };
  $$('button',shade).forEach(b=>b.onclick=cancel);
  $('footer button',shade).focus();
},t=>t==='dismiss-preview');

for(const [id,keyName,toggle,letters,first,second] of [
 ['caps','Caps Lock','CapsLock','CAT','CAT','cat'],
 ['lang','한/영','Lang1','RK','가','rk']
]){
  const goal='첫 줄은 <b>'+first+'</b>, 둘째 줄은 <b>'+second+'</b>를 입력해요.';
  const hint='화면 자판에서 '+keyName+' → '+letters.split('').join(' → ')+' → Enter를 눌러요. '+keyName+'을 다시 누른 뒤 같은 글자 키를 눌러요.';
  station(3,id,keyName+' 연습',goal,hint,'같은 키를 눌러도 '+keyName+' 상태에 따라 '+first+' 또는 '+second+'가 나와요.',(r,done)=>{
    const [top,bottom]=GAME.step.exam?(id==='caps'?['BUS','bus']:['나','sk']):[first,second];
    const keys=bottom.toUpperCase().split('').map(c=>'Key'+c);
    const rows=KB_ROWS.map(row=>'<div>'+row.map(([code,k,ko,w])=>{
      const hot=code===toggle||code==='Enter'||keys.includes(code);
      return '<button style="flex:'+(w||1)+'" '+(hot?'data-hot="'+code+'"':'disabled')+'>'+esc(k)+(ko?' '+ko:'')+'</button>';
    }).join('')+'</div>').join('');
    r.innerHTML='<div class="paper note-paper compare-input"><div>파일　　 편집　　 보기</div><textarea readonly aria-label="입력 결과"></textarea><output aria-live="polite"></output><section class="fn-board">'+rows+'</section></div>';
    const box=$('textarea',r);
    let active=false,line=0,index=0;
    function paint(){
      const expected=active!==(line===0)?toggle:keys[index]||'Enter';
      for(const b of $$('[data-hot]',r))b.classList.toggle('aim',!GAME.step.review&&b.dataset.hot===expected&&!(line&&index===keys.length));
      $('[data-hot='+toggle+']',r).setAttribute('aria-pressed',active);
      $('output',r).textContent=(line+1)+'번째 줄　·　'+(id==='caps'?(active?'Caps Lock 켜짐 · 대문자':'Caps Lock 꺼짐 · 소문자'):(active?'가 · 한글':'A · 영어'));
      $('#ime').textContent=id==='lang'&&active?'가':'A';
    }
    for(const b of $$('[data-hot]',r))b.onclick=()=>{
      if(GAME.done)return;
      const code=b.dataset.hot;
      if(code===toggle)active=!active;
      else if(code==='Enter'){
        if(line||index!==keys.length)return panelTip('첫 줄을 완성하고 Enter를 눌러요.');
        line=1;index=0;box.value+='\n';
      }else{
        if(index===keys.length)return panelTip('Enter로 다음 줄로 내려가요.');
        if(active!==(line===0))return panelTip(keyName+'을 눌러 입력 상태를 바꿔요.');
        if(code!==keys[index])return panelTip('글자 키 순서를 확인해요.');
        index++;
        box.value=line?top+'\n'+bottom.slice(0,index):id==='lang'&&index===1?(GAME.step.exam?'ㄴ':'ㄱ'):top.slice(0,index);
      }
      paint();
      if(box.value===top+'\n'+bottom)done();
    };
    paint();
  });
}

brightnessLesson(3,'fn');
const boardURL='https://class.example.invalid/';
function chromeTask(id,title,text,hint,build){
  station(1,id,title,text,hint,'가상 Chrome에서 성공했어요. 실제 수업에서도 같은 위치를 찾아보세요.',(r,done)=>{
    r.innerHTML=`<div class="mini-browser"><div class="tabs"><span>학급 소식</span><button title="새 탭">＋</button></div>
      <div class="bar"><button title="뒤로">←</button><span aria-hidden="true">→　↻</span><input aria-label="주소창" value="${boardURL}"><button title="Chrome 메뉴">⋮</button></div>
      <div class="browser-menu" hidden></div><section><h2>1학년 수업 공지</h2><p>수요일 발표 장소는 컴퓨터실입니다.</p></section></div>`;
    const [plus,back,more]=$$('button',r),bar=$('input',r),menu=$('.browser-menu',r),page=$('section',r),tabs=$('.tabs',r);
    bar.onfocus=()=>bar.select();more.onclick=()=>menu.hidden=!menu.hidden;
    plus.disabled=id!=='newtab';back.disabled=id!=='back';more.disabled=!['find','zoom','resetZoom','smaller'].includes(id);
    bar.readOnly=id!=='url';
    build({r,done,plus,back,bar,menu,page,tabs});
  });
}
chromeTask('newtab','새 탭 열기','한 창 안에서 공지를 남겨 두고 새 탭을 여세요.','탭 옆 +를 눌러요. 실제 단축키는 Ctrl+T예요.',({plus,done,tabs})=>{
  let count=0;plus.onclick=()=>{tabs.insertAdjacentHTML('beforeend','<span>새 탭</span>');if(++count===(GAME.step.exam?2:1))done();};
});
chromeTask('closeTab','필요 없는 탭 닫기','창은 남겨 두고 자료 탭만 닫으세요.','자료 옆 ×를 눌러요. 실제 단축키는 Ctrl+W예요.',({tabs,done})=>{
  const names=GAME.step.exam?['행사','과제','광고']:['자료'];
  for(const name of names){
    const tab=document.createElement('span');tab.innerHTML=name+' <button aria-label="'+name+' 닫기">×</button>';tabs.append(tab);
    $('button',tab).onclick=()=>{if(name==='과제')return panelTip('과제 탭은 남겨 두세요.');tab.remove();if($$('span button',tabs).length===(GAME.step.exam?1:0))done();};
  }
});
chromeTask('reopen','닫은 탭 복구','방금 닫은 자료 탭을 다시 여세요.','실제 Chrome에서 Ctrl+Shift+T예요. 여기서는 탭 줄을 우클릭해요.',({tabs,done,menu})=>{
  tabs.oncontextmenu=e=>{e.preventDefault();menu.hidden=false;menu.innerHTML='<button>닫은 탭 다시 열기　Ctrl+Shift+T</button>';$('button',menu).onclick=()=>{menu.hidden=true;tabs.insertAdjacentHTML('beforeend','<span>자료</span>');done();};};
});
chromeTask('url','주소창과 검색창','사이트 주소는 위쪽 주소창에 입력해요. 주소창에 <b>goedu.kr</b>을 입력하고 Enter를 눌러요.','Chrome에서 Ctrl+L은 주소창 선택이에요. 페이지 안 검색창은 검색어를 찾는 곳이에요.',({bar,done,page})=>{
  page.innerHTML='<label>공지 검색<input placeholder="공지에서 검색"></label>';
  bar.onkeydown=e=>{if(e.key==='Enter'&&LAB.browserHelpers.host(LAB.browserHelpers.normalize(bar.value))===(GAME.step.exam?'mail.google.com':'goedu.kr')){page.textContent=GAME.step.exam?'학교 메일 · 가상 화면':'교육용 클라우드 지원시스템 · 가상 화면';done();}};
});
chromeTask('back','이전 페이지로','잘못 연 페이지에서 이전 공지로 돌아가요.','왼쪽 화살표를 눌러요. 실제 단축키는 Alt+←예요.',({back,done,page,bar})=>{
  page.textContent='학교 행사 사진';bar.value+='photos';let via=GAME.step.exam;back.onclick=()=>{if(via){via=false;bar.value=boardURL+'schedule';page.textContent='일정표';return;}bar.value=boardURL;page.textContent='1학년 수업 공지';done();};
});
chromeTask('find','페이지에서 찾기','공지에서 컴퓨터실을 찾아 강조하세요.','⋮ → 찾기 → 컴퓨터실 입력. 실제 단축키는 Ctrl+F예요.',({menu,page,done})=>{
  const room=GAME.step.exam?'과학실':'컴퓨터실';$('p',page).textContent='수요일 수업 장소는 '+room+'입니다.';
  menu.innerHTML='<button>찾기　Ctrl+F</button>';
  $('button',menu).onclick=()=>{menu.hidden=true;page.insertAdjacentHTML('afterbegin','<input aria-label="찾기">');const input=$('input',page);input.focus();input.oninput=()=>{if(input.value===room){$('p',page).innerHTML='수요일 수업 장소는 <mark>'+room+'</mark>입니다.';done();}};};
});
for(const [id,start,goal] of [['zoom',100,120],['smaller',120,90],['resetZoom',160,100]])
 chromeTask(id,'웹페이지 배율','화면 배율을 '+goal+'%로 맞추세요.','⋮에서 +, −, 초기화를 사용해요. 실제 단축키는 Ctrl과 + 또는 −, 원래 크기는 Ctrl+0이에요.',({menu,page,done})=>{
  let scale=start,ready=!GAME.step.exam||id!=='resetZoom';
  const target=GAME.step.exam?({zoom:140,smaller:80,resetZoom:100})[id]:goal;
  menu.innerHTML='<button>−</button><output></output><button>+</button><button>초기화</button>';
  const paint=()=>{$('output',menu).textContent=scale+'%';page.style.fontSize=scale+'%';};paint();
  $$('button',menu).forEach((b,i)=>b.onclick=()=>{scale=Math.min(180,Math.max(50,i===2?100:scale+(i?10:-10)));paint();if(scale===120)ready=true;if(scale===target&&ready)done();});
});

const kinds=[['hwp','한글 문서'],['hwpx','한글 문서'],['docx','워드 문서'],['pptx','발표 자료'],['xlsx','계산표'],['pdf','읽기용 문서'],['jpg','사진'],['png','그림'],['mp3','소리'],['mp4','영상'],['zip','압축 파일'],['exe','실행 프로그램'],['txt','텍스트']];
function filePane(names){
  return '<div class="file-pane"><header>←　 →　 ↑　 ↻ <b>이 PC　›　문서</b><input placeholder="문서 검색"></header><div class="command-line">＋ 새로 만들기　⌄　 │　 정렬 ⌄　　 보기 ⌄　　 ···</div><aside>홈<br>바탕 화면<br>다운로드<br><strong>문서</strong><br>사진<br>내 PC<br>휴지통</aside><div class="file-list">'+names.map(n=>'<button>'+iconSVG(extOf(n.split('　')[0]),25)+n+'</button>').join('')+'</div><output></output><footer>'+names.length+'개 항목</footer></div>';
}
for(const [id,start,end] of [['document',0,6],['media',6,10],['other',10,13]]){
  const list=kinds.slice(start,end);
  station(2,id,'파일 종류와 확장자','파일명 끝의 점 뒤가 확장자예요. '+list.map(([ext,name])=>ext+'는 '+name).join(', ')+'. <b>'+list[1][1]+'</b> 파일의 속성을 여세요.','해당 파일을 우클릭한 뒤 속성을 눌러요.','속성에서 파일의 종류와 크기를 확인해요. 출처가 불분명한 exe는 실행하지 마세요.',(r,done)=>{
    const target=GAME.step.exam?{document:'pptx',media:'mp3',other:'zip'}[id]:list[1][0];
    const shown=GAME.step.exam?shuffle(list):list;
    r.innerHTML=filePane(shown.map(([ext],i)=>'자료'+(i+1)+'.'+ext));
    $('input',r).oninput=e=>$$('button',r).forEach(b=>b.hidden=!b.textContent.includes(e.target.value));
    const out=$('output',r);
    $$('button',r).forEach((b,i)=>b.oncontextmenu=e=>{
      e.preventDefault();$$('button',r).forEach(el=>el.classList.toggle('connected',el===b));out.innerHTML='<button>속성</button>';
      $('button',out).onclick=()=>{out.textContent=shown[i][1]+' · '+(20+i*10)+' KB';if(shown[i][0]===target)done();else panelTip('속성에 표시된 파일 종류를 다시 살펴봐요.');};
    });
  });
}
for(const [id,title,goal,hint] of [
 ['many','여러 파일 선택','사진 두 장만 함께 선택하세요.','첫 파일을 클릭하고 Ctrl을 누른 채 다른 사진을 클릭해요.'],
 ['zip','압축하기','사진 두 장만 모아 ZIP 파일로 압축하세요.','Ctrl을 누르고 두 사진을 선택 → 우클릭 → ZIP 파일로 압축'],
 ['unzip','압축 풀기','체험학습.zip의 압축을 풀고 사진을 확인하세요.','zip 우클릭 → 모두 추출 → 추출'],
 ['size','파일 크기 확인','가장 용량이 큰 파일의 속성을 여세요.','1MB는 약 1,000KB예요. 파일을 우클릭하고 속성을 눌러요.'],
 ['search','파일 검색','문서 폴더에서 이름에 소풍이 들어간 파일을 검색하고 여세요.','문서 검색 칸에 소풍 입력 → 결과 더블클릭'],
 ['same','같은 이름의 파일','원래 파일을 보존하면서 두 번째 파일도 저장하세요.','새 이름으로 저장을 눌러요. 덮어쓰면 기존 내용이 바뀌어요.']
])station(2,id,title,goal,hint,'내 파일의 이름과 저장 위치를 확인하면 다음에도 쉽게 찾을 수 있어요.',(r,done)=>{
  const group=GAME.step.exam?'축제':'체험학습';
  const files=id==='unzip'?[group+'.zip']:GAME.step.exam?['발표.txt　6 KB','축제.jpg　820 KB','풍경.png　3 MB','축제.hwp　12 MB','공연.jpg　1 MB']:['소풍.jpg　400 KB','메모.txt　8 KB','학교.png　2 MB'];
  r.innerHTML=filePane(files);
  const out=$('output',r),items=$$('button',r),input=$('input',r);
  const photos=()=>items.every((b,i)=>b.classList.contains('connected')===/\.(jpg|png)/.test(files[i]));
  if(id==='same'){
    out.innerHTML='메모.txt가 이미 있습니다. <button>덮어쓰기</button> <button>새 이름으로 저장</button>';
    const [overwrite,keep]=$$('button',out);
    overwrite.onclick=()=>panelTip('기존 파일을 남겨 두려면 다른 이름을 써요.');
    keep.onclick=()=>{out.textContent='메모 (1).txt 저장 완료';done();};return;
  }
  input.oninput=()=>items.forEach((b,i)=>b.hidden=!files[i].includes(input.value.trim()));
  items.forEach((b,i)=>{
    b.onclick=e=>{
      if(!e.ctrlKey)items.forEach(a=>a.classList.remove('connected'));
      b.classList.toggle('connected');
      if(id==='many'&&photos())done();
    };
    b.ondblclick=()=>{if(id==='search'&&i===(GAME.step.exam?1:0)&&input.value.includes(GAME.step.exam?'축제':'소풍')){out.textContent=files[i]+' 열림';done();}};
    b.oncontextmenu=e=>{
      e.preventDefault();if(!b.classList.contains('connected'))b.click();
      out.innerHTML='<button>속성</button> <button>'+(id==='unzip'?'모두 추출':'ZIP 파일로 압축')+'</button>';
      const [info,zip]=$$('button',out);
      info.onclick=()=>{out.textContent='문서 / '+files[i];if(id==='size'&&i===(GAME.step.exam?3:2))done();};
      zip.onclick=()=>{
        if(id==='unzip'){out.innerHTML='문서 / '+group+' <button>추출</button>';$('button',out).onclick=()=>{out.textContent=group+' / 소풍.jpg, 학교.png';done();};}
        else if(id==='zip'&&photos()){out.textContent=group+'.zip · 사진 '+files.filter(n=>/\.(jpg|png)/.test(n)).length+'장';done();}
        else panelTip('먼저 필요한 파일을 선택해요.');
      };
    };
  });
});
lesson(2,'lost','삭제한 파일 찾기','휴지통에서 과제.txt를 문서로 복원하세요.','휴지통에서 파일 우클릭 → 복원','원래 위치로 돌아왔어요.',()=>{
 closeAllWins();resetFS({trash:[{id:'lost',name:'과제.txt',from:'docs'}]});openExplorer('trash',{max:true});
},(t,d)=>N('lost')?.parent==='docs'&&(!GAME.step.exam||t==='open'&&d.id==='lost'));
lesson(2,'download','다운로드한 파일 찾기','방금 내려받은 안내.txt를 찾아 여세요.','파일 탐색기 → 다운로드 → 안내.txt 더블클릭','파일을 내려받은 폴더를 확인했어요.',()=>{
 closeAllWins();LAB.seed();LAB.download(GAME.step.exam?'시간표.txt':'안내.txt','오늘의 안내');openExplorer('docs',{max:true});
},(t,d)=>t==='open'&&d.id===LAB.state.lastDownloadId);

lesson(6,'saveas','다른 이름으로 저장','원본 초안.hwp는 그대로 두고 문서 폴더에 <b>발표완성.hwp</b>로 저장하세요.','파일 → 다른 이름으로 저장 → 발표완성 → 저장','저장은 현재 파일을 고치고 다른 이름으로 저장은 새 파일을 만들어요.',()=>{
 closeAllWins();resetFS({docs:[{id:'draft',name:'초안.hwp',content:'산현중 발표'}]});openNode('draft');
},(t,d)=>t==='saveas'&&d.folder==='docs'&&d.name===(GAME.step.exam?'103_독서록.hwp':'발표완성.hwp')&&!!N('draft'));
for(const [id,title,goal,hint] of [
 ['profile','학교 계정으로 전환','개인 계정 대신 학교 계정으로 전환하세요.','오른쪽 프로필 → @goedu.kr 계정'],
 ['stranger','다른 학생의 계정','이전 학생의 계정이 열려 있어요. 자료를 열지 말고 계정에서 나오세요.','선생님께 알리고 프로필 → 로그아웃'],
 ['logout','자리 비우기','공용 노트북에서 학교 계정의 사용을 끝내세요.','창 닫기만으로는 로그아웃되지 않아요. 프로필 → 로그아웃'],
 ['password','비밀번호 저장 요청','공용 노트북에 비밀번호가 저장되지 않게 하세요.','저장 안 함을 눌러요. 비밀번호는 다른 사람에게 알려 주지 않아요.'],
 ['check','비밀번호 입력 오류','한글 입력과 대문자 고정을 끄고 화면의 연습 암호를 입력하세요.','화면의 한/영과 Caps Lock을 한 번씩 누른 뒤 cat!을 입력해요.'],
 ['cloud','다른 노트북에서도 열기','이 학교 계정으로 다른 기기에서도 볼 수 있게 과제.txt를 내 드라이브에 올리세요.','내 드라이브 → 파일 업로드 → 과제.txt','학교 계정으로 내 드라이브에 접속하면 다른 기기에서도 열 수 있어요.']
])station(6,id,title,goal,hint,id==='check'?'● 표시는 주변 사람이 암호를 읽지 못하게 해요.':id==='cloud'?'이 PC의 문서는 이 기기에, 드라이브의 파일은 계정에 연결된 온라인 공간에 저장돼요.':'개인 정보와 파일을 보호하려면 공용 기기에서 로그아웃하고 내려받은 개인 파일도 정리해요.',(r,done)=>{
  const email=id==='profile'?'cat@example.invalid':id==='stranger'?'다른 학생':schoolID;
  r.innerHTML='<section class="paper account-page"><div class="account-tabs"><span>학교 자료실　　 ×</span>　＋</div><div class="account-bar">←　 →　 ↻　 <span>학교 자료실 · 가상 Chrome</span>　 ⋮</div><button class="avatar" aria-label="프로필" title="프로필">산</button><h2>학교 자료실 · 연습</h2><p>'+email+'</p><div class="profile-menu" hidden><button>'+schoolID+'</button> <button>로그아웃</button></div><output></output></section>';
  const out=$('output',r),profile=$('.profile-menu',r);
  $('.avatar',r).onclick=()=>profile.hidden=!profile.hidden;
  const [change,leave]=$$('button',profile);
  change.onclick=()=>{if(id==='profile'){$('p',r).textContent=schoolID;profile.hidden=true;done();}};
  leave.onclick=()=>{
    if(GAME.step.exam&&id==='stranger'){
      r.innerHTML='<h2>계정 선택</h2><button>cat@example.invalid</button><button>'+schoolID+'</button>';
      $('button:last-child',r).onclick=done;return;
    }
    if(['logout','stranger'].includes(id)||id==='password'&&out.dataset.safe){r.textContent='로그아웃되었습니다.';done();}
  };
  if(id==='password'){
    out.innerHTML='비밀번호를 저장하시겠습니까?　<button>저장</button> <button>저장 안 함</button>';
    const [yes,no]=$$('button',out);yes.onclick=()=>panelTip('다음 학생이 사용할 수 있어요. 저장하지 마세요.');no.onclick=()=>{out.textContent='저장하지 않았습니다.';out.dataset.safe='1';if(!GAME.step.exam)done();};
  }
  if(id==='check'){
    const practicePW=GAME.step.exam?'bus#':'cat!';
    out.innerHTML='<button>한/영 · 가</button> <button>Caps Lock 켜짐</button><label>연습 암호 '+practicePW+'만 입력<input type="password" autocomplete="off" maxlength="4"></label>';
    const [a,b]=$$('button',out);a.onclick=()=>{a.textContent='영문 A';a.disabled=true;};b.onclick=()=>{b.textContent='Caps Lock 꺼짐';b.disabled=true;};
    $('input',out).oninput=e=>{if(a.disabled&&b.disabled&&e.target.value===practicePW){e.target.value='';done();}};
  }
  if(id==='cloud'){
    const name=GAME.step.exam?'독서록.txt':'과제.txt';
    out.innerHTML='이 PC　›　문서　›　'+name+'　<button>내 드라이브</button>';
    $('button',out).onclick=()=>{
      out.innerHTML='<button>파일 업로드</button>';
      $('button',out).onclick=()=>{
        out.innerHTML=(GAME.step.exam?'<button>독서록_초안.txt</button> ':'')+'<button>'+name+'</button>';
        $('button:last-child',out).onclick=()=>{out.textContent='내 드라이브 / '+name;done();};
      };
    };
  }
});

lesson(0,'hidden','창이 사라졌어요','최소화된 파일 탐색기를 작업 표시줄에서 찾아 다시 보이게 하세요.','작업 표시줄의 노란 폴더를 눌러요.','최소화한 창은 작업 표시줄에서 다시 열 수 있어요.',()=>{closeAllWins();minWin(openExplorer('docs'));},(t,d,f)=>{if(t==='restore'&&d.app==='explorer')f.back=true;return f.back&&(!GAME.step.exam||t==='max'&&d.app==='explorer');});
const byId=id=>workshop.find(q=>q.id===id);
// Assessment examples deliberately differ from the guided files and sentences.
const examText={
 char:['수요일 운동장 집합','장','장소를 나타내는 낱말에서 마지막 글자 장만 선택하세요.'],
 word:['내일 도서관 모임','도서관','더블클릭으로 모임 장소만 선택하세요.'],
 line:['안내문\n발표 순서 2조\n끝','발표 순서 2조','첫 줄과 끝 줄을 남기고 가운데 줄의 글자만 선택하세요.'],
 shift:['오늘 체험학습','체험학습','Shift와 방향키로 날짜를 빼고 행사 이름만 선택하세요.'],
 insert:['준비물: 공책, 자','준비물: 공책, 연필, 자','공책과 자 사이에 연필을 추가하세요. 쉼표 다음은 한 칸씩 띄워요.'],
 replace:['금요일 2교시 미술실','목요일 3교시 미술실','장소는 두고 일정을 목요일 3교시로 수정하세요.'],
 blank:['국어\n\n과학\n\n정보','국어\n과학\n정보','빈 줄 두 개만 없애고 세 과목을 한 줄씩 남기세요.'],
 undo:['발표 장소: 강당','발표 장소: 강당','실수로 덮어쓴 발표 장소를 다시 입력하지 않고 복구하세요.'],
 address:['','class07@goedu.kr','연습 아이디 class07 뒤에 학교 도메인 @goedu.kr을 붙여 한 주소로 입력하세요.'],
 symbols:['','A#2! 50%','대문자와 띄어쓰기를 지켜 <b>A#2! 50%</b>를 입력하세요.'],
 brackets:['','(Team_3)?','발표 파일의 표시 이름 <b>(Team_3)?</b>를 입력하세요.'],
 capital:['','Blue Cat 07','단어 첫 글자만 대문자로 하여 <b>blue cat 07</b>을 입력하세요.'],
 newline:['','산현중학교\n1학년 3반\n발표 2조','산현중학교, 1학년 3반, 발표 2조를 쉼표 없이 세 줄에 입력하세요.']
};
const examGoals={
 boot:'수업 전에 꺼져 있는 노트북을 사용할 수 있게 준비하세요.',
 parts:'글자를 입력하는 곳을 먼저, 결과를 보는 곳을 나중에 선택하세요.',
 charge:'배터리가 부족해요. 옆면의 다른 연결 기기는 건드리지 말고 전원을 공급하세요.',
 usb:'외장 마우스를 연결하세요. 충전용 케이블과 구분하세요.',
 ports:'장비 담당입니다. 제시된 여섯 기기의 연결 위치를 모두 찾아보세요.',
 light:'화면을 한 번 어둡게 한 뒤 가장 밝은 상태로 맞추세요.',
 sound:'발표용 음량을 40 이상 50 이하로 맞추세요.',
 speaker:'개인 헤드폰 대신 학급 모두가 들을 수 있는 장치로 바꾸세요.',
 hidden:'숨겨진 파일 탐색기를 되찾아 화면 가득 펼치세요.',
 backspace:'커서 왼쪽에 중복된 글자를 두 번 지워 도서관만 남기세요.',
 delete:'커서 오른쪽의 잘못된 두 글자를 지워 체육관을 만드세요.',
 home:'줄 끝에서 맨 앞으로 이동한 뒤 첫 글자 바로 뒤로 한 칸 이동하세요.',
 end:'줄 처음에서 맨 뒤로 이동한 뒤 마지막 글자 앞으로 한 칸 이동하세요.',
 arrow:'커서를 오른쪽으로 세 칸 옮겨 두 번째 단어 앞에 놓으세요.',
 tab:'마우스 없이 학년에서 번호까지 갔다가 반 칸으로 한 칸 돌아오세요.',
 escape:'인쇄를 취소한 뒤 남아 있는 메모장에서 준비물 세 가지만 한꺼번에 선택하세요.',
 caps:'첫 줄은 BUS, 둘째 줄은 bus가 되도록 화면 자판을 사용하세요.',
 lang:'첫 줄에는 나, 둘째 줄에는 sk를 화면 자판으로 입력하세요.',
 fn:'발표를 시작합니다. 밝기를 30%까지 낮췄다가 100%로 되돌리세요.',
 newtab:'공지 탭을 남겨 두고 조사용 빈 탭 두 개를 추가하세요.',
 closeTab:'공지와 과제 탭만 남기고 광고와 행사 탭을 닫으세요.',
 reopen:'실수로 닫은 자료 탭을 되살리세요.',
 url:'현재 주소 대신 학교 구글 메일 사이트 mail.google.com으로 이동하세요.',
 back:'사진에서 한 단계 전의 일정표를 거쳐 학급 공지까지 돌아가세요.',
 find:'공지에 나온 실험 장소인 과학실을 페이지 내 검색으로 강조하세요.',
 zoom:'발표 자료가 작아요. 페이지 배율을 140%로 맞추세요.',
 smaller:'한 화면에 자료가 들어오도록 배율을 80%로 맞추세요.',
 resetZoom:'배율을 먼저 120%로 바꾼 뒤 기본 배율로 되돌리세요.',
 document:'발표 슬라이드에 해당하는 파일의 속성을 확인하세요.',
 media:'음악을 담은 오디오 파일의 속성을 확인하세요.',
 other:'압축 파일의 속성을 확인하세요. 실행 파일은 열지 마세요.',
 many:'파일 목록에서 사진 세 장만 한꺼번에 선택하세요.',
 zip:'메모와 문서를 제외하고 사진 세 장만 한 ZIP 파일로 묶으세요.',
 unzip:'축제.zip 안의 사진을 쓸 수 있게 풀어 주세요.',
 size:'KB와 MB를 비교해 가장 큰 파일의 속성을 확인하세요.',
 search:'이름에 축제가 들어간 파일을 검색하고 그중 사진만 여세요.',
 same:'이전 모둠의 기록과 내 기록이 둘 다 남도록 저장하세요.',
 lost:'과제.txt를 원래 위치로 복원한 다음 문서 폴더에서 다시 여세요.',
 download:'방금 내려받은 시간표.txt를 찾아 열어 보세요.',
 saveas:'초안.hwp를 보존하고 문서 폴더에 103_독서록.hwp로 제출본을 만드세요.',
 profile:'개인 계정에서 학교 자료를 볼 수 있는 계정으로 전환하세요.',
 stranger:'앞 학생의 계정에서 안전하게 나온 뒤 내 학교 계정을 선택하세요.',
 logout:'다음 사람이 내 자료를 볼 수 없도록 학교 서비스 사용을 끝내세요.',
 password:'다음 학생에게 내 비밀번호가 남지 않도록 요청을 처리하고 계정에서도 나오세요.',
 check:'입력 상태 두 가지를 고치고 화면 속 연습 암호만 입력하세요.',
 cloud:'다른 컴퓨터에서도 열 수 있도록 독서록.txt만 내 드라이브에 올리세요.'
};
const examHints={
 parts:'키보드부터 누르고 화면을 눌러요.', hidden:'작업 표시줄의 폴더를 누른 다음 창 오른쪽 위의 네모를 눌러요.',
 tab:'Tab을 두 번 누른 다음 Shift를 누른 채 Tab을 눌러요.', escape:'Esc를 누르고 필기도구부터 모자까지 드래그해요.',
 caps:'Caps Lock을 켜고 B, U, S를 입력해요. Enter로 줄을 바꾸고 Caps Lock을 끈 뒤 같은 키를 눌러요.',
 lang:'한글로 바꾸고 S, K를 누르면 나가 돼요. Enter로 줄을 바꾸고 영어로 바꿔 같은 키를 눌러요.',
 closeTab:'광고와 행사 탭의 ×를 각각 눌러요.', find:'Chrome 메뉴에서 찾기를 열고 과학실을 입력해요.',
 url:'주소 표시줄에 mail.google.com을 입력하고 Enter를 눌러요.',
 many:'Ctrl을 누른 채 사진 세 장을 차례로 클릭해요.', zip:'Ctrl로 사진 세 장만 선택한 다음 압축해요.',
 search:'검색 칸에 축제를 입력하고 사진 파일을 열어요.',saveas:'다른 이름으로 저장에서 문서 폴더와 103_독서록이라는 이름을 확인해요.',
 stranger:'먼저 로그아웃하고 @goedu.kr 계정을 선택해요.',password:'저장을 거절하고 프로필에서 로그아웃해요.',
 check:'영어로 바꾸고 Caps Lock을 끈 다음 연습 암호를 입력해요.',cloud:'파일 업로드에서 독서록.txt를 선택해요.',
 lost:'휴지통에서 과제.txt를 복원하고 문서 폴더로 가서 두 번 클릭해요.',
 sound:'작업 표시줄의 스피커를 누르고 음량 막대를 45 근처로 옮겨요.'
};
const reviewOf=(q,exam=true)=>({...q,review:true,exam,
  ...(exam?{text:examText[q.id]?.[2]||examGoals[q.id],title:'실전 · '+q.title,hint:examText[q.id]?'완성할 내용 또는 선택 범위<br>'+examText[q.id][1].replaceAll('\n','<br>'):examHints[q.id]||q.hint}:{}),
  setup(){setupBoard();LAB.reset();q.setup();}
});
const emergencyIDs='charge usb light sound speaker insert replace blank undo caps lang tab backspace delete reopen back find resetZoom smaller search same unzip size lost download profile stranger password check logout hidden'.split(' ');
const emergency={id:'rescue',name:'컴퓨터 응급실',color:'var(--coral)',init(){LAB.reset();},steps:[]};
const symptoms=[
 '배터리가 거의 없어요. 충전 표시가 나오게 해요.','마우스가 연결되지 않았어요.','밝기를 한 번 낮춘 뒤 100%로 올려요.',
 '소리가 안 나요. 볼륨을 30 이상으로 맞추고 소리가 나게 해요.','헤드폰을 뺐는데 스피커에서 소리가 안 나요.',
 '학교 이름에서 한 글자가 빠졌어요. 산현중학교로 고쳐요.',
 '초등학교로 잘못 적었어요. 중학교로 바꿔요.','두 줄 사이에 빈 줄이 생겼어요. 빈 줄만 없애요.','방금 글을 덮어썼어요. 원래 글로 되돌려요.',
 '첫 줄에 CAT, 둘째 줄에 cat을 만드세요.','첫 줄에는 한글 가, 둘째 줄에는 영어 rk를 입력하세요.','입력 칸을 옮기고 싶어요. 키보드로 학년에서 반으로 이동하세요.',
 '글자가 겹쳤어요. 커서 왼쪽 한 글자를 지워요.','커서 오른쪽에 초가 잘못 들어갔어요. 그 글자만 지워요.',
 '자료 탭을 실수로 닫았어요. 다시 열어 주세요.','엉뚱한 페이지로 왔어요. 이전 공지로 돌아가요.','긴 공지에서 컴퓨터실을 찾아 강조해요.',
 '웹페이지가 너무 커졌어요. 원래 크기로 돌려요.','화면이 커서 내용이 안 보여요. 90%로 줄여요.',
 '소풍 사진이 어디 있죠? 이름으로 검색해서 열어요.','메모.txt가 이미 있어요. 원본과 새 파일을 모두 남겨요.',
 '사진이 압축돼 있어요. 폴더에 풀어 주세요.','파일이 너무 커서 전송할 수 없어요. 가장 큰 파일의 속성을 열어요.',
 '과제.txt를 실수로 지웠어요. 원래 위치로 되돌려요.','방금 받은 안내.txt가 안 보여요. 찾아 열어 주세요.',
 '개인 계정에 들어와서 학교 자료가 안 보여요. 학교 계정으로 바꿔요.','다른 학생의 계정이 열려 있어요. 자료를 열지 말고 계정에서 나와요.',
 '공용 노트북이 비밀번호를 기억하려고 해요. 저장을 막아 주세요.','암호가 계속 틀려요. 입력 상태를 둘 다 고치고 연습 암호만 써요.','다음 학생이 내 계정을 볼 수 있어요. 계정에서 나오세요.','파일 탐색기가 사라졌어요. 작업 표시줄에서 원래 창을 다시 보이게 하세요.'
];
emergency.steps=emergencyIDs.map((id,i)=>({...reviewOf(byId(id),false),title:'산현냥이의 구조 요청',text:symptoms[i],learn:'해결했어요! '+byId(id).learn}));
STAGES.splice(STAGES.indexOf(finalTest),0,emergency);
const baseStart=startStage;
startStage=function(i){
  if(STAGES[i]===emergency)emergency.steps=shuffle(emergency.steps);
  baseStart(i);
};
const extraExam=[];
for(const unit of [5,0,3,1,2,6]){
  const stage=STAGES[unit],activities=workshop.filter(q=>q.unit===unit);
  const questions=activities.map(q=>reviewOf(q));
  const guided=activities.filter(q=>!['hidden','fn','lost','stranger'].includes(q.id)).map(q=>({...q,lv:'guide',allowHint:false,text:q.text+(q.hint===q.text?'':'<br><span class="sub">'+q.hint+'</span>')}));
  if(unit===5){
    stage.steps.forEach((q,i)=>q.originalIndex=i);
    stage.steps[0].setup=closeAllWins;
    stage.steps.unshift(...guided.splice(0,5));

  }
  stage.steps.splice(stage.steps.findIndex(q=>q.review),0,...guided);
  stage.steps.push(...questions);
  const normal=shuffle(questions.filter(q=>!emergencyIDs.includes(q.id)&&q.id!=='fn'));
  const repair=shuffle(emergency.steps.filter(q=>q.unit===unit));
  const selected=unit===5?questions.find(q=>q.id==='ports'):normal[0]||questions.find(q=>q.id!==repair[0].id);
  extraExam.push(selected,repair.find(q=>q.id!==selected.id&&q.id!=='fn')||repair[0]);
}
finalTest.steps=[...shuffle([...finalTest.steps.slice(0,-1),...extraExam]),powerTest];

const mission=STAGES[4],old=mission.steps;
const challenge=(title,text,hint,setup,on,learn)=>({title,text,hint,setup,on,learn,lv:'real',allowHint:true,independent:true});
const openChrome=challenge('수업 시작','작업 표시줄에서 Chrome을 열어요.','빨강·노랑·초록 원을 눌러요.',closeAllWins,(t,d)=>t==='open-win'&&d.app==='chrome','웹 브라우저가 열렸어요.');
const getFile=challenge('발표 자료 내려받기','학급 공지에서 발표자료.txt를 내려받아요.','공지 아래 파일 이름을 클릭해요.',()=>{
  closeAllWins();
  LAB.state.refreshed=true;LAB.startBrowser(boardURL);
  const button=document.createElement('button');button.textContent='↓ 발표자료.txt 다운로드';
  button.onclick=()=>{N('pres').parent='down';refreshViews();button.textContent='다운로드 완료';emit('class-download');};
  LAB.webTarget('.school-board').append(button);
},t=>t==='class-download','다운로드 폴더에 저장됐어요.');
const clean=challenge('임시 파일 정리','다운로드의 임시메모.txt만 휴지통에 보내요.','파일 선택 → Delete',()=>{
 closeAllWins();mk('down',{id:'tmp-note',name:'임시메모.txt'});openExplorer('down',{max:true});
},()=>N('tmp-note')?.parent==='trash','필요 없는 파일만 골라 정리했어요.');
const snapImage={...shortcuts[2],title:'발표 화면 캡처',learn:'발표에 필요한 이미지를 가져왔어요.'};
const refreshClass=STAGES[5].steps.find(s=>s.refresh);
const reportStart={...old[0],text:'작업 표시줄에서 <b>파일 탐색기</b>를 열어 발표를 준비해요.',setup:closeAllWins};
const restorePhoto={...old[8],text:'메모장을 닫고 휴지통에서 발표에 쓸 <b>사진1.jpg</b>를 복원해요.'};
const finishWindows={...old[9],text:'사용한 가상 창을 모두 닫고 바탕 화면으로 돌아가요.',setup(){closeAllWins();openExplorer('docs');}};
const useTwo={...splitSteps[1],setup:splitPractice,title:'화면 분할로 발표 장소 확인',text:'자료는 왼쪽, 메모는 오른쪽 절반에 배치한 뒤 발표 장소를 메모하세요.'};
const opening=[boot,byId('charge'),openChrome,byId('profile'),refreshClass,getFile,useTwo];
const ending=[snapImage,clean,byId('logout'),finishWindows,old[10]];
mission.steps=[...opening,...[reportStart,...old.slice(1,8),restorePhoto].map((q,i)=>({...q,legacyIndex:i})),...ending]
 .map(q=>({...q,lv:'real',allowHint:true,independent:true,hint:q.hint||q.text}));
mission.time=mission.steps.length+'단계';
