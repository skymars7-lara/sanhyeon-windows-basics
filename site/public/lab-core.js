'use strict';

const LAB = {
  state: {}, routes: {}, startMenu: null,
  reset(extra = {}) {
    LAB.closeStart();
    LAB.state = Object.assign({powered:true,signedIn:false,email:'practice@example.invalid',portalJoined:false,volume:0,output:'스피커',zoom:100},extra);
  },
  closeStart() { if(LAB.startMenu)LAB.startMenu.remove();LAB.startMenu=null; },
  download(name,content) {
    const node=mk('down',{name:uniqueName('down',name),content});
    LAB.state.lastDownloadId=node.id;
    refreshViews();
    emit('lab',{action:'download',id:node.id,name:node.name});
    return node;
  },
  async pickFile({title='파일 열기',folder='docs'}={}) {
    let current=N(folder)?.type==='folder'?folder:'docs';
    let selected=null;
    const pending=dialog({title,wide:true,html:'<div class="lab-picker"><div class="lab-picker-top"></div><div class="lab-picker-body"><nav class="lab-picker-nav"></nav><div class="lab-picker-files"></div></div><label class="lab-picker-name">파일 이름<input readonly aria-label="선택한 파일 이름"></label></div>',buttons:[{label:'열기',value:'open',pri:true},{label:'취소',value:'cancel'}]});
    const modal=$$('.dlg-back').at(-1);
    const box=$('.lab-picker',modal);
    const confirm=$('.wb.pri',modal);
    const render=()=>{
      $('.lab-picker-top',box).innerHTML=`<button type="button" data-up ${N(current)?.parent?'':'disabled'}>위 폴더</button><span>내 PC › ${esc(N(current)?.name||'문서')}</span>`;
      $('.lab-picker-nav',box).innerHTML=['desktop','docs','down','pics'].map(id=>`<button type="button" data-folder="${id}" class="${current===id?'selected':''}">${esc(ROOTS[id])}</button>`).join('');
      $('.lab-picker-files',box).innerHTML=kids(current).map(n=>`<button type="button" data-file="${esc(n.id)}" class="${selected===n.id?'selected':''}"><span class="lab-file-kind">${n.type==='folder'?'폴더':'파일'}</span>${esc(n.name)}</button>`).join('')||'<p>이 폴더에는 파일이 없어요.</p>';
      $('.lab-picker-name input',box).value=selected&&N(selected)?N(selected).name:'';
      confirm.disabled=!selected;
      $('[data-up]',box).onclick=()=>{if(N(current)?.parent){current=N(current).parent;selected=null;render();}};
      $$('[data-folder]',box).forEach(b=>b.onclick=()=>{current=b.dataset.folder;selected=null;render();});
      $$('[data-file]',box).forEach(b=>{
        const n=N(b.dataset.file);
        b.onclick=()=>{
          if(n.type==='folder'){current=n.id;selected=null;render();return;}
          selected=n.id;
          $$('[data-file]',box).forEach(item=>item.classList.toggle('selected',item===b));
          $('.lab-picker-name input',box).value=n.name;
          confirm.disabled=false;
        };
        b.ondblclick=()=>{if(n.type==='file'){selected=n.id;confirm.disabled=false;confirm.click();}};
      });
    };
    render();
    const result=await pending;
    return result==='open'&&selected?N(selected):null;
  },
  launch(app) {
    LAB.closeStart();
    let w;
    if(app==='explorer')w=openExplorer('docs');
    else if(app==='chrome')w=LAB.openChrome();
    else w=openWin(app,{text:''});
    emit('lab',{action:'app-launch',app,query:LAB.state.startQuery||''});
    return w;
  },
  openStart() {
    if(LAB.startMenu){LAB.closeStart();return;}
    const panel=document.createElement('div');panel.className='lab-start';
    panel.innerHTML=`<div class="start-main">
      <label><input data-lab="app-search" placeholder="앱, 설정 및 문서 검색" aria-label="시작 메뉴 검색" autocomplete="off"></label>
      <div class="start-head"><b>고정됨</b><button data-expand>모두 표시 ﹀</button></div>
      <div class="lab-start-apps"></div>
      <div class="start-recent"><b>최근 항목</b><div><span>📄　연습메모.txt</span><span>📁　문서</span></div><b>모두　　 <small>보기: 간단히 ﹀</small></b><p>📁　7-Zip</p></div>
      <div class="lab-start-bottom"><span>◉　user</span><button type="button" aria-label="전원" title="전원" data-lab="power-menu">⏻</button></div>
      <div class="lab-power-menu" hidden><button type="button" data-lab="shutdown">시스템 종료</button><button type="button" data-lab="restart">다시 시작</button></div>
    </div><aside><i></i><b>모바일에서</b>설정 필요<p>☏　메시지</p><p>♧　통화</p><p>⇥　파일 보내기</p><small>시작에서 통화, 메시지 및 최근 활동을 보려면 모바일 장치를 설정합니다.</small></aside>`;
    $('#overlay').appendChild(panel);LAB.startMenu=panel;
    const apps=[['edge','Microsoft Edge','🌐'],['mail','Outlook','📨'],['store','Microsoft Store','🛍️'],['photo','사진','🏞️'],['settings','설정','⚙️'],['xbox','Xbox','🟢'],['cards','Solitaire','🃏'],['paint','그림판','🎨'],['linkedin','LinkedIn','in'],['calc','계산기','🧮'],['clock','시계','🕘'],['notepad','메모장'],['explorer','파일 탐색기'],['chrome','Google Chrome']];
    let expanded=false;
    const show=()=>{
      const query=$('[data-lab=app-search]',panel).value.trim().toLowerCase();LAB.state.startQuery=query;
      const results=query?apps.filter(([id,name])=>(id==='chrome'?'크롬':'').concat(id,name).toLowerCase().replaceAll(' ','').includes(query.replaceAll(' ',''))):apps.slice(0,expanded?apps.length:12);
      $('.start-head b',panel).textContent=query?'검색 결과':'고정됨';
      $('.start-recent',panel).hidden=!!query||expanded;
      $('[data-expand]',panel).hidden=!!query;
      $('.lab-start-apps',panel).innerHTML=results.map(([id,name,icon])=>{
        const live=['notepad','explorer','settings','chrome'].includes(id);
        return '<button type="button" '+(live?'data-app="'+id+'"':'disabled')+'><i>'+(live&&TB_ICONS[id]||icon)+'</i>'+name+'</button>';
      }).join('')||'<p>검색 결과가 없습니다.</p>';
      $$('[data-app]',panel).forEach(b=>b.onclick=()=>LAB.launch(b.dataset.app));
    };
    $('[data-expand]',panel).onclick=e=>{expanded=!expanded;e.currentTarget.textContent=expanded?'간단히 ︿':'모두 표시 ﹀';show();};
    const search=$('[data-lab=app-search]',panel);
    search.oninput=()=>{show();emit('lab',{action:'app-search',query:LAB.state.startQuery});};
    search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&search.value.trim()){e.preventDefault();$('[data-app]',panel)?.click();}};
    $('[data-lab=power-menu]',panel).onclick=()=>{$('.lab-power-menu',panel).hidden=!$('.lab-power-menu',panel).hidden;emit('lab',{action:'power-menu'});};
    $('[data-lab=shutdown]',panel).onclick=LAB.shutdown;
    $('[data-lab=restart]',panel).onclick=()=>{LAB.closeStart();closeAllWins();LAB.state.powered=true;emit('lab',{action:'restart'});};
    show();search.focus();emit('lab',{action:'start-open'});
  }
};

LAB.reset();
TB_ICONS.chrome=TB_ICONS.edge;
TB_APPS[3]=['chrome','Google Chrome'];
const baseTaskbarClick=onTaskbarClick;
onTaskbarClick=function(app){
  if(app==='start'||app==='search')return LAB.openStart();
  if(app==='chrome'||app==='edge'){
    LAB.closeStart();
    const w=WM.wins.find(w=>w.app==='chrome'&&!w.closed);
    if(w){if(w.min)restoreWin(w);else if(WM.active===w)minWin(w);else focusWin(w);emit('lab',{action:'chrome-open'});return w;}
    return LAB.openChrome();
  }
  return baseTaskbarClick(app);
};
document.addEventListener('pointerdown',e=>{if(LAB.startMenu&&!e.target.closest('.lab-start')&&!e.target.closest('[data-tb=start]')&&!e.target.closest('[data-tb=search]'))LAB.closeStart();},true);

LAB.shutdown=()=>{
  LAB.closeStart();
  LAB.state.powered=false;
  $('.power-keys')?.remove();
  closeAllWins();
  openWin('power',{poweredOff:true,max:true});
  emit('lab',{action:'shutdown'});
};
LAB.powerKeys=()=>{
  const panel=document.createElement('section');
  panel.className='power-keys';
  panel.innerHTML='<b>바탕 화면에서 종료 창 열기</b><div><button data-lab="alt" aria-pressed="false">Alt</button> + <button data-lab="f4">F4</button></div>화면 속 키를 왼쪽부터 눌러요.';
  $('#overlay').append(panel);
  const alt=$('[data-lab=alt]',panel);
  alt.onclick=()=>alt.setAttribute('aria-pressed',String(alt.getAttribute('aria-pressed')!=='true'));
  $('[data-lab=f4]',panel).onclick=async()=>{
    if(alt.getAttribute('aria-pressed')!=='true')return panelTip('먼저 화면 속 Alt를 눌러요.');
    alt.setAttribute('aria-pressed','false');
    if(WM.wins.length)return panelTip('열린 창을 먼저 닫고 바탕 화면에서 시도해요.');
    const pending=dialog({title:'Windows 종료',html:'<div class="db"><label>컴퓨터가 수행할 작업을 선택하세요.<br><select data-lab="power-choice"><option value="off">시스템 종료</option><option value="restart">다시 시작</option></select></label></div>',buttons:[{label:'확인',value:true,pri:true},{label:'취소',value:false}]});
    const choice=$('[data-lab=power-choice]');
    if(!await pending||!panel.isConnected)return;
    if(choice.value==='off')LAB.shutdown();
    else panelTip('다시 시작하면 컴퓨터가 다시 켜져요. 시스템 종료를 선택해요.');
  };
};

APP.power={name:'노트북 전원',geo:{w:.72,h:.7,x:.1,y:.08},title:()=> '가상 노트북',mount(w){
  w.body.innerHTML=`<div class="lab-boot"><h2>${w.poweredOff?'종료되었습니다':'가상 노트북'}</h2><p>${w.poweredOff?'가상 노트북의 전원을 껐어요.':'화면 속 전원 버튼을 눌러 노트북을 켜 보세요.'}</p><button type="button" data-lab="power-on">전원 켜기</button><small>이 수업 노트북에는 윈도우 비밀번호가 없어요.<br>실제 노트북 전원이 아닌 가상 화면에서 연습해요.</small></div>`;
  $('[data-lab=power-on]',w.body).onclick=()=>{LAB.state.powered=true;closeWin(w,true);emit('lab',{action:'power-on'});};
}};

APP.settings={name:'설정',geo:{w:.86,h:.86,x:.03,y:.02},title:()=> '설정',mount(w){w.settingsTab='sound';LAB.renderSettings(w);}};
LAB.renderSettings=function(w){
  w.body.innerHTML=`<div class="lab-settings"><nav>${[['sound','소리'],['display','화면']].map(([id,name])=>`<button type="button" data-setting-tab="${id}" class="${w.settingsTab===id?'selected':''}">${name}</button>`).join('')}</nav><div class="lab-setting-page"></div></div>`;
  $$('[data-setting-tab]',w.body).forEach(b=>b.onclick=()=>{w.settingsTab=b.dataset.settingTab;LAB.renderSettings(w);emit('lab',{action:'settings-tab',tab:w.settingsTab});});
  const page=$('.lab-setting-page',w.body);
  if(w.settingsTab==='sound'){
    page.innerHTML=`<h2>소리</h2><label>출력 장치<select data-lab="output"><option ${LAB.state.output==='스피커'?'selected':''}>스피커</option><option ${LAB.state.output==='헤드폰'?'selected':''}>헤드폰</option></select></label><label>볼륨 <output>${LAB.state.volume}%</output><input type="range" data-lab="volume" aria-label="볼륨" min="0" max="100" value="${LAB.state.volume}"></label><p>소리를 들을 출력 장치를 선택하세요.</p>`;
    $('[data-lab=output]',page).onchange=e=>{LAB.state.output=e.target.value;emit('lab',{action:'sound-change'});};
    $('[data-lab=volume]',page).oninput=e=>{LAB.state.volume=Number(e.target.value);$('output',page).textContent=LAB.state.volume+'%';emit('lab',{action:'sound-change'});};
  }else{
    page.innerHTML=`<h2>화면과 글자</h2><label>글자 크기 <output>${LAB.state.zoom}%</output><input type="range" data-lab="text-size" aria-label="글자 크기" min="100" max="150" step="10" value="${LAB.state.zoom}"></label><p class="lab-text-preview" style="font-size:${16*LAB.state.zoom/100}px">작은 글자를 읽기 편하게 바꿔 보세요.</p>`;
    $('[data-lab=text-size]',page).oninput=e=>{LAB.state.zoom=Number(e.target.value);$('output',page).textContent=LAB.state.zoom+'%';$('.lab-text-preview',page).style.fontSize=16*LAB.state.zoom/100+'px';emit('lab',{action:'text-size'});};
  }
};

const baseStartStage=startStage;
startStage=function(index){LAB.reset();baseStartStage(index);$('#tb-stage').textContent=GAME.stage.name;};
