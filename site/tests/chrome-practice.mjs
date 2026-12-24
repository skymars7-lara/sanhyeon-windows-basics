// Run against a locally served trainer with Chrome. Native OS shortcuts are checked separately.
import {lessons} from '../src/lessons.js';
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const origin=process.env.SCHOOL_URL||'http://127.0.0.1:4173/';
const dir=mkdtempSync(join(tmpdir(),'lesson-qa-'));
const chrome=spawn(process.env.CHROME||join(process.env.LOCALAPPDATA,'Google/Chrome/Application/chrome.exe'),
  ['--headless','--mute-audio','--disable-gpu','--disable-extensions','--no-first-run','--disable-background-networking','--user-data-dir='+dir,'--remote-debugging-pipe','--window-size=1280,800','about:blank'],
  {stdio:['ignore','ignore','ignore','pipe','pipe']});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let session,seq=0,buf='';
const jobs=new Map();
chrome.stdio[4].setEncoding('utf8').on('data',chunk=>{
  buf+=chunk;
  while(buf.includes('\0')){
    const i=buf.indexOf('\0'),msg=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);
    if(jobs.has(msg.id)){jobs.get(msg.id)(msg);jobs.delete(msg.id);}
    if(msg.method==='Runtime.exceptionThrown'){
      console.error(msg.params.exceptionDetails.exception?.description?.slice(0,220));
      process.exitCode=1;
    }
  }
});
async function call(method,params={},sessionId=session){
  const result=await new Promise(resolve=>{
    jobs.set(++seq,resolve);
    chrome.stdio[3].write(JSON.stringify({id:seq,method,params,sessionId})+'\0');
  });
  if(result.error)throw Error(result.error.message);
  return result.result;
}
async function js(expression){
  const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||'evaluation error');
  return r.result.value;
}
async function open(){
  const targetId=(await call('Target.getTargets')).targetInfos.find(t=>t.type==='page').targetId;
  session=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await call('Runtime.enable');
  await call('Page.navigate',{url:origin+'trainer.html?stage=5'});
  for(let i=0;i<150;i++){
    await wait(120);
    if(await js("typeof finalTest!=='undefined'&&document.readyState==='complete'"))return;
  }
  throw Error('Trainer not ready');
}
const quote=JSON.stringify;
const tb=a=>'[data-tb="'+a+'"]',nav=a=>'[data-nv="'+a+'"]',file=a=>'[data-id="'+a+'"]',icon=a=>'[data-icon="'+a+'"]',tid=a=>'[data-tid="'+a+'"]',lab=a=>'[data-lab="'+a+'"]',act=a=>'[data-action="'+a+'"]',cap=a=>'.win:not(.inactive) [data-cap="'+a+'"]';
const ta='.win:not(.inactive) textarea';
async function pos(s){
  const p=await js(`(()=>{const a=[...document.querySelectorAll(${quote(s)})].filter(e=>e.getClientRects().length);for(const e of a.reverse()){
    e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    if(e.contains(document.elementFromPoint(x,y)))return {x,y};
  }return a.length?'covered':'missing'})()`);
  if(typeof p==='string')throw Error(p+' '+s);
  return p;
}
const mouse=(type,p,more={})=>call('Input.dispatchMouseEvent',{type,...p,...more});
async function click(s,count=1,button='left'){
  const p=await pos(s);
  for(let i=1;i<=count;i++){
    const a={button,clickCount:i};
    await mouse('mousePressed',p,a);await mouse('mouseReleased',p,a);
  }
}
const dbl=s=>click(s,2),right=s=>click(s,1,'right');
async function drag(from,to){
  const a=await pos(from),b=await pos(to);
  await mouse('mousePressed',a,{button:'left',buttons:1,clickCount:1});
  await mouse('mouseMoved',{x:a.x+15,y:a.y+10},{buttons:1});
  await mouse('mouseMoved',b,{buttons:1});await mouse('mouseReleased',b,{button:'left',clickCount:1});
}
async function key(k,modifiers=0){
  const letter=k.length===1;
  const a={key:letter?k.toLowerCase():k,code:letter?'Key'+k.toUpperCase():k,modifiers,
    windowsVirtualKeyCode:letter?k.toUpperCase().charCodeAt(0):({Enter:13,Delete:46,F2:113,F5:116,End:35,Home:36,Escape:27,Backspace:8,Tab:9,ArrowLeft:37,ArrowRight:39})[k]};
  await call('Input.dispatchKeyEvent',{type:'rawKeyDown',...a});
  if(k==='Enter')await call('Input.dispatchKeyEvent',{type:'char',...a,text:'\r'});
  await call('Input.dispatchKeyEvent',{type:'keyUp',...a});
}
const ctrl=k=>key(k,2);
const insert=text=>call('Input.insertText',{text});
async function fill(s,text){await click(s);await ctrl('a');await insert(text);}
async function submit(s,t){await fill(s,t);await key('Enter');}
async function field(s,v){
  await pos(s);
  await js(`(()=>{const e=document.querySelector(${quote(s)});e.value=${quote(v)};for(const t of ['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))})()`);
}
async function select(text,s=ta){
  await click(s);
  if(!await js(`(()=>{const el=document.activeElement,t=${quote(text)},p=el.value.indexOf(t);if(p<0)return false;el.setSelectionRange(p,p+t.length);return true})()`))throw Error('missing text '+text);
}
const flow=(...actions)=>async()=>{for(const a of actions)await (typeof a==='function'?a():click(a));};
const app=(name,id)=>flow(tb('start'),()=>fill(lab('app-search'),name),'.lab-start-apps [data-app="'+id+'"]');
const openFile=id=>()=>dbl(file(id));
const press=k=>()=>ctrl(k);
const end=()=>key('End',2);
const edit=text=>flow(ta,end,()=>insert(text));
const menu=cmd=>flow('[data-note='+(cmd==='save'?'file':'edit')+']',tid('note-'+cmd));
const turn=()=>wait(100);
const newFolder=name=>flow('[data-cmd=new]',tid('new-folder'),turn,()=>submit('.ren',name));
const rename=(s,name)=>flow(s,()=>wait(700),s+' .nm',turn,()=>submit('.ren',name));
const saveAs=name=>flow('[data-m=file]',tid('hwp-saveas'),turn,()=>fill('.sa-name',name),tid('sa-save'));
const restore=id=>flow(nav('trash'),()=>right(file(id)),tid('m-restore'));
const cutTo=(id,folder,...path)=>flow(file(id),press('x'),nav(folder),...path,press('v'),()=>wait(180));
const profileID=()=>submit(lab('student-id'),'cat01@goedu.kr');
const powerMenu=flow(tb('start'),lab('power-menu'),lab('shutdown'));
const powerKeys=flow(lab('alt'),lab('f4'),'.dlg .wb.pri');
const split=flow('[data-paper=left] .split-key','[data-paper=right] .split-key');
async function dragPaper(side){
  const a=await pos('[data-paper='+side+'] .titlebar .tt');
  const b=await js("(()=>{const r=document.querySelector('#wins').getBoundingClientRect();return {x:r."+ (side==='left'?'left+3':'right-3')+",y:r.top+90}})()");
  await mouse('mousePressed',a,{button:'left',buttons:1,clickCount:1});
  await mouse('mouseMoved',b,{buttons:1});
  await mouse('mouseReleased',b,{button:'left',clickCount:1});
}
const memoPlace=()=>fill('[data-paper=right] textarea','컴퓨터실');
const lang='.language-board [data-code=Lang1]';
const type=letters=>async()=>{for(const l of letters)await key(l);await wait(650)};
const minimize=flow(cap('min'),tb('explorer')),openMemo=flow(()=>right(file('memo')),tid('m-open')),drop=()=>drag(file('doodle'),file('trash'));
const review={
5:[app('파일 탐색기','explorer'),file('trash'),tb('explorer'),minimize,app('메모장','notepad'),press('r'),flow(lab('student-profile'),profileID)],
0:[openFile('lab-memo'),cap('max'),tb('explorer'),openMemo,drop],
3:[lang,type('sk'),type('rkrk'),type('book'),type('desk')],
1:[flow(ta,press('a'),press('c')),flow(()=>select('과학'),press('c')),flow(()=>select('도서관'),menu('copy')),flow(ta,end,press('v')),flow(()=>select('★'),press('v')),flow(()=>select('임시'),press('x')),flow(()=>select('취소'),menu('cut')),flow(()=>select('산현중'),press('c'),end,press('v')),flow(()=>select('실천'),press('x'),end,press('v')),flow(()=>select('독서록'),press('x'),end,press('v')),menu('save'),flow(ta,press('s')),flow(split,memoPlace)],
2:[rename(file('lab-report'),'복습.txt'),newFolder('과학발표'),flow(nav('down'),cutTo('letter','docs')),flow(nav('down'),file('game'),()=>key('Delete')),restore('diary')],
6:[flow(edit('오늘의 기록'),press('s')),openFile('lab-report'),flow(edit('도서관 모임'),press('s')),flow(edit('과학'),menu('save')),flow(edit('국어'),press('s'))],
};
const wheel=(selector,modifiers,deltaY,n)=>async()=>{
  const p=await pos(selector);
  for(let i=0;i<n;i++)await mouse('mouseWheel',p,{modifiers,deltaX:0,deltaY});
  await wait(130);
};
const deleteItem=id=>flow(file(id),()=>key('Delete'));
const folders=()=>dbl(icon('수행평가'));
const guides={
  5:[...review[5].slice(1,5),lab('reload'),lab('student-profile'),profileID],
  0:[file('trash'),openFile('f_hw'),cap('max'),cap('min'),tb('explorer'),cap('close'),openMemo,drop,
    flow(openFile('f_tr'),openFile('map')),flow(cap('max'),cap('close')),
    flow(()=>drag(file('junk'),file('trash')),openFile('f_hw'),cap('max'))],
  3:[type('fj'),type('rk'),lang,type('hi')],
  1:[ta,press('a'),press('c'),flow(ta,end,()=>key('Enter'),press('v')),flow(ta,press('z')),flow(ta,press('y')),
    flow(()=>select('바나나'),press('x')),flow(ta,()=>key('Home',2),press('v')),menu('save'),flow(ta,press('s')),
    wheel('.ph-body',2,-120,5),wheel('.ph-body',2,120,5),wheel('.pano-body',8,1000,6),
    null,null,null,flow('.snip-paper button',press('v')),press('s'),flow(nav('pics'),openFile('snips'),openFile('notice-png')),
    flow(ta,press('z')),flow(()=>select('숙제: 수학 익힘책 23쪽','.win.inactive textarea'),press('c'),'.win.inactive textarea',press('v'),press('s')),split,memoPlace],
  2:[tb('explorer'),nav('down'),file('cat'),nav('docs'),newFolder('수행평가'),flow(nav('down'),file('form'),press('c')),
    flow(nav('docs'),folders,press('v'),()=>wait(180)),flow(nav('down'),cutTo('letter','docs')),
    flow(folders,()=>dbl(icon('수행평가_양식.hwp')),edit('산현중')),saveAs('수행평가_완성'),flow(edit('수행평가'),press('s')),
    flow(edit('작성 완료'),cap('close'),tid('ask-save')),rename(icon('수행평가_완성.hwp'),'수행평가_제출용.hwp'),
    flow(nav('down'),deleteItem('game')),restore('diary'),flow(nav('trash'),deleteItem('game'),tid('perm-yes')),
    flow(nav('down'),cutTo('book','docs',openFile('f_kor'))),flow(nav('docs'),openFile('f_sci'),newFolder('실험보고서')),
    flow(nav('docs'),openFile('intro'),edit('저는 학생입니다.'),saveAs('자기소개_최종')),
    flow(tb('explorer'),nav('pics'),newFolder('체험학습'),nav('down'),cutTo('cat','pics',()=>dbl(icon('체험학습'))),nav('down'),deleteItem('ad'))],
  6:[openFile('lab-report'),edit('나는 컴퓨터를 배운다.'),flow(ta,press('s')),openFile('lab-report')],
  4:[tb('explorer'),flow(nav('docs'),newFolder('최종과제')),flow(nav('down'),cutTo('pres','docs',()=>dbl(icon('최종과제')))),openFile('pres'),edit('산현중'),flow(()=>select('윈도우'),press('c'),()=>select('★'),press('v')),menu('save'),flow(cap('close'),turn,openFile('pres')),flow(cap('close'),turn,restore('p1')),cap('close'),powerMenu]
};
if(process.argv[2]==='jump'){
  guides[1][1]=flow(ta,press('a'));
  guides[1][4]=flow(ta,press('z'));
  guides[1][5]=flow(ta,press('y'));
  guides[2][8]=flow(()=>dbl(icon('수행평가_양식.hwp')),edit('산현중'));
  guides[4][10]=powerKeys;
  guides[5][4]=()=>key('F5');
  guides[1][21]=flow(()=>dragPaper('left'),()=>dragPaper('right'));
}
const button=(label,scope='.workshop')=>async()=>{
 const s=await js("(()=>{const b=[...document.querySelectorAll("+quote(scope+" button")+")].find(x=>x.textContent.trim()==="+quote(label)+"&&x.getClientRects().length);if(b)b.dataset.qa='target';return !!b})()");
 if(!s)throw Error('missing '+label);
 await click('[data-qa=target]');await js("document.querySelectorAll('[data-qa]').forEach(b=>delete b.dataset.qa)");
};
const part=id=>'[data-part='+id+']',f=n=>'.file-list button:nth-child('+n+')';
const two=flow(f(1),async()=>{const p=await pos(f(3));for(const type of ['mousePressed','mouseReleased'])await mouse(type,p,{button:'left',clickCount:1,modifiers:2});});
const input=v=>()=>fill('.workshop input',v);
const more='.bar button:last-child',avatar='.avatar';
const compareKeys=(mode,letters)=>{const seq=[mode,...letters.split('').map(k=>'Key'+k)].map(code=>'[data-hot='+code+']');return flow(...seq,async()=>{if(await js('GAME.done'))throw Error('first line passed');},'[data-hot=Enter]',...seq);};
const brightness=flow('[data-hot=Fn]','[data-hot=F2]',...Array(5).fill('[data-hot=F3]'),async()=>{if(await js('GAME.done'))throw Error('90 percent passed');},'[data-hot=F3]');
const cases={
 ports:async()=>{
   for(let i=0;i<6;i++){
     const id=await js("document.querySelector('.plug-task').dataset.target");
     if(!i)await click('[data-port='+(id==='a'?'c':'a')+']');
     if(await js('GAME.done'))throw Error('premature port pass');
     await click('[data-port='+id+']');
   }
 },hidden:tb('explorer'),boot:lab('power-on'),parts:flow(part('screen'),part('keys')),charge:flow(button('충전기'),part('usb'),async()=>{if(await js('GAME.done'))throw Error('USB-A accepted a charger');},part('charge')),usb:flow(button('유선 마우스'),part('usb')),light:brightness,
 sound:flow('.sound-tray',()=>field('.quick-sound input',20),async()=>{if(await js('GAME.done'))throw Error('low volume passed');},()=>field('.quick-sound input',45)),speaker:flow(()=>right('.sound-tray'),lab('sound-settings'),()=>field(lab('output'),'스피커')),
 char:()=>select('중'),word:async()=>{const p=await js("(()=>{const e=document.querySelector('.workshop textarea'),r=e.getBoundingClientRect();return {x:r.left+14+parseFloat(getComputedStyle(e).fontSize)*3.3,y:r.top+18};})()");for(const clickCount of [1,2])for(const type of ['mousePressed','mouseReleased'])await mouse(type,p,{button:'left',clickCount});},line:flow(ta,press('a')),shift:flow(ta,end,()=>key('ArrowLeft',8),()=>key('ArrowLeft',8)),
 undo:flow(ta,press('z')),backspace:()=>key('Backspace'),delete:()=>key('Delete'),home:()=>key('Home'),end:()=>key('End'),arrow:()=>key('ArrowRight'),tab:()=>key('Tab'),escape:async()=>{const content=await js("document.querySelector('.preview-shade article').textContent");await key('Escape');if(await js("!!document.querySelector('.preview-shade')||document.querySelector('.np-ta').value!=="+quote(content)))throw Error('popup did not preserve document');},
 caps:compareKeys('CapsLock','CAT'),lang:compareKeys('Lang1','RK'),fn:brightness,
 newtab:button('＋'),closeTab:button('×'),reopen:flow(()=>right('.tabs'),button('닫은 탭 다시 열기　Ctrl+Shift+T')),url:()=>submit('.bar input','goedu.kr'),back:button('←'),find:flow(more,button('찾기　Ctrl+F'),()=>fill('.mini-browser section input','컴퓨터실')),
 zoom:flow(more,button('+'),button('+')),smaller:flow(more,button('−'),button('−'),button('−')),resetZoom:flow(more,button('초기화')),
 many:two,zip:flow(two,()=>right(f(1)),button('ZIP 파일로 압축')),unzip:flow(()=>right(f(1)),button('모두 추출'),button('추출')),size:flow(()=>right(f(3)),button('속성')),search:flow(input('소풍'),()=>dbl(f(1))),same:button('새 이름으로 저장'),
 lost:flow(()=>right(file('lost')),tid('m-restore')),download:flow(nav('down'),()=>dbl(icon('안내.txt'))),saveas:saveAs('발표완성'),
 profile:flow(avatar,button('cat01@goedu.kr')),stranger:flow(avatar,button('로그아웃')),logout:flow(avatar,button('로그아웃')),password:button('저장 안 함'),check:flow(button('한/영 · 가'),button('Caps Lock 켜짐'),input('cat!')),cloud:flow(button('내 드라이브'),button('파일 업로드'),button('과제.txt'))
};
for(const id of ['document','media','other'])cases[id]=flow(()=>right(f(2)),button('속성'));
for(const [id,value] of Object.entries({insert:'산현중학교',replace:'나는 산현중학교 학생입니다.',blank:'첫 줄\n둘째 줄',address:'cat01@goedu.kr',symbols:'!@#%',brackets:'()_?',capital:'Cat 01',newline:'산현중\n1학년'}))cases[id]=()=>fill(ta,value);
guides[4]=[cases.boot,cases.charge,tb('chrome'),cases.profile,lab('reload'),'.school-board button',flow(split,memoPlace),...guides[4].slice(0,9),null,flow(file('tmp-note'),()=>key('Delete')),cases.logout,...guides[4].slice(9)];

const ctrlFile=i=>async()=>{const p=await pos(f(i));for(const type of ['mousePressed','mouseReleased'])await mouse(type,p,{button:'left',clickCount:1,modifiers:2});};
const photos=flow(f(2),ctrlFile(3),ctrlFile(5));
const repeatAction=(fn,n)=>flow(...Array(n).fill(fn));
const examCases={
 parts:flow(part('keys'),part('screen')),hidden:flow(tb('explorer'),cap('max')),
 char:()=>select('장'),line:()=>select('발표 순서 2조'),shift:flow(ta,end,repeatAction(()=>key('ArrowLeft',8),4)),
 backspace:repeatAction(()=>key('Backspace'),2),delete:repeatAction(()=>key('Delete'),2),
 home:flow(()=>key('Home'),()=>key('ArrowRight')),end:flow(()=>key('End'),()=>key('ArrowLeft')),arrow:repeatAction(()=>key('ArrowRight'),3),
 tab:flow(()=>key('Tab'),()=>key('Tab'),()=>key('Tab',8)),escape:flow(cases.escape,()=>select('필기도구, 물, 모자')),
 caps:compareKeys('CapsLock','BUS'),lang:compareKeys('Lang1','SK'),fn:flow('[data-hot=Fn]',repeatAction('[data-hot=F2]',2),repeatAction('[data-hot=F3]',7)),
 newtab:repeatAction(button('＋'),2),closeTab:flow('[aria-label="광고 닫기"]','[aria-label="행사 닫기"]'),back:repeatAction(button('←'),2),
 url:()=>submit('.bar input','mail.google.com'),find:flow(more,button('찾기　Ctrl+F'),()=>fill('.mini-browser section input','과학실')),
 zoom:flow(more,repeatAction(button('+'),4)),smaller:flow(more,repeatAction(button('−'),4)),resetZoom:flow(more,repeatAction(button('−'),4),button('초기화')),
 many:photos,zip:flow(photos,()=>right(f(2)),button('ZIP 파일로 압축')),size:flow(()=>right(f(4)),button('속성')),search:flow(input('축제'),()=>dbl(f(2))),
 lost:flow(cases.lost,nav('docs'),openFile('lost')),download:flow(nav('down'),()=>dbl(icon('시간표.txt'))),saveas:saveAs('103_독서록'),
 stranger:flow(cases.stranger,button('cat01@goedu.kr')),password:flow(cases.password,cases.logout),check:flow(button('한/영 · 가'),button('Caps Lock 켜짐'),input('bus#')),cloud:flow(button('내 드라이브'),button('파일 업로드'),button('독서록.txt'))
};
for(const [id,ext] of Object.entries({document:'pptx',media:'mp3',other:'zip'}))examCases[id]=flow(async()=>{const i=await js("[...document.querySelectorAll('.file-list button')].findIndex(b=>b.textContent.endsWith('."+ext+"'))");await right(f(i+1));},button('속성'));
for(const [id,value] of Object.entries({insert:'준비물: 공책, 연필, 자',replace:'목요일 3교시 미술실',blank:'국어\n과학\n정보',address:'class07@goedu.kr',symbols:'A#2! 50%',brackets:'(Team_3)?',capital:'Blue Cat 07',newline:'산현중학교\n1학년 3반\n발표 2조'}))examCases[id]=()=>fill(ta,value);
let pass=0,failed=0;
async function wrongAnswers(){
  const cases=[
    [5,0,app('메모장','notepad')],[0,0,file('lab-memo')],[3,2,type('fj')],
    [1,1,flow(()=>select('음악'),press('c'))],
    [1,5,flow(()=>select('임시'),press('c'))],
    [1,8,flow(()=>select('실천'),press('c'),end,press('v'))],
    [1,10,flow(ta,press('s'))],[1,11,menu('save')],
    [2,0,rename(file('lab-report'),'다른이름.txt')],
    [6,3,flow(edit('과학'),press('s'))],
    [5,6,flow(lab('student-profile'),()=>submit(lab('student-id'),'cat01'))],
    [1,12,memoPlace],[5,13,flow('.sound-tray',()=>field('.quick-sound input',35))]
  ];
  for(const [s,j,action] of cases){
    await js('startStage('+s+');goToStep(GAME.stage.steps.findIndex(q=>q.review)+'+j+')');
    await flow(action)();
    await wait(120);
    if(await js("GAME.done||GAME.completed.size||document.querySelector('.stars-earned').textContent!=='★ 0'"))throw Error('False positive '+s+'.'+j);
  }
  await js('startStage(4);goToStep(GAME.stage.steps.length-1)');
  for(const wrong of [flow(lab('f4')),flow(lab('alt'),lab('f4'),'.dlg .wb:not(.pri)'),flow(lab('alt'),lab('f4'),()=>field(lab('power-choice'),'restart'),'.dlg .wb.pri'),flow(tb('start'),lab('power-menu'),lab('restart'))]){
    await wrong();await wait(80);
    if(await js('GAME.done||!LAB.state.powered||GAME.completed.size'))throw Error('False shutdown');
  }
  console.log('Wrong answers rejected:',cases.length+4);
}
async function exercise(stage,index,id,action){
  const title=await js("GAME.step.title");
  const [activity,original]=await js('[GAME.step.id,GAME.step.originalIndex]');
  action=(await js('!!GAME.step.exam')&&examCases[activity])||cases[activity]||(stage===5&&original!==null&&!await js('GAME.step.review')?guides[5][original]:action);
  try{
    if(!await js('GAME.stageIdx==='+stage+'&&GAME.si==='+index))throw Error('wrong step');
    if(!action)throw Error('no action');
    if(await js('GAME.done'))throw Error('already passed');
    const before=await js("Number(document.querySelector('.stars-earned').textContent.slice(1))");
    await flow(action)();
    for(let n=0;n<10;n++){if(await js("GAME.done"))break;await wait(90);}
    const state=await js("[GAME.done,document.querySelector('#p-success').offsetHeight,Number(document.querySelector('.stars-earned').textContent.slice(1)),GAME.completed.has(GAME.si),GAME.step.review]");
    if(!state[0]||!state[1]||!state[3]||state[2]!==before+(state[4]?3:1))throw Error('score '+before+' => '+state);
    pass++;
  }catch(e){
    failed++;
    console.log('FAIL',id,title,e.message.slice(0,140),await js("document.querySelector('#p-tip').innerText.slice(0,35)+' '+[...document.querySelectorAll('.win .titlebar')].map(x=>x.innerText.slice(0,18)).join()"));
  }
}
async function voiceTest(){
  await js("window.spoken=[];speechSynthesis.speak=u=>spoken.push([u.lang,u.text,u.pitch,u.rate]);speechSynthesis.cancel=()=>{}");
  await click('#voice-repeat');
  await click(lab('power-on'));
  await wait(1200);
  await click('#voice-toggle');
  await click('#b-next');
  await wait(130);
  const first=await js("spoken.slice()");
  await click('#voice-toggle');
  await click('#voice-repeat');
  const all=await js("spoken.slice()");
  if(first.length!==2||first[0][2]<=1||first[1][2]<=first[0][2]||first[1][3]<=first[0][3]||!first[1][1].includes('성공')||all.length!==4||all[2][1]!==all[3][1]||all.some(([lang,t])=>lang!=='ko-KR'||t.includes('다음 단계')))throw Error('voice mismatch');
}
async function main(){
  await open();
  const units=process.argv.slice(3).length?process.argv.slice(3).map(Number):lessons.map(l=>l.simulator);
  const mode=process.argv[2]||'review';
  if(mode==='voice')return voiceTest();
  if(mode==='negative')return wrongAnswers();
  if(mode==='final'){
    // In this throwaway tab, exercise every eligible item in the final trainer, including the final-only items.
    await js("finalTest.steps=[...STAGES.slice(0,-1).flatMap(s=>s.steps.filter(q=>q.review&&!q.os)),...finalQuestions,powerTest];startStage(STAGES.length-1)");
    const all=await js("finalTest.steps.map(q=>[STAGES.slice(0,-1).findIndex(s=>s.steps.includes(q)),STAGES.slice(0,-1).flatMap(s=>[s.steps.filter(x=>x.review).indexOf(q)]).find(i=>i>=0)])");
    for(const [i,[s,j]] of all.entries()){
      if(i){
        if(await js("GAME.done && GAME.si+1==="+i))await click('#b-next');
        else await js('goToStep('+i+')');
      }
      await exercise(lessons.length,i,'final '+s+'.'+j,s<0?[powerKeys,press('s'),press('v')][all.length-1-i]:review[s]?.[j]);
    }
  }else for(const s of units){
    await js('startStage('+s+')');
    const guide=mode==='guide'||mode==='jump';
    const ids=await js("GAME.stage.steps.map((q,i)=>[i,q.review||false,q.os||false]).filter(a=>a[1]==="+(!guide)+")");
    const prev=pass;
    for(const [j,[i,,os]] of ids.entries()){
      if(os)continue;
      if(mode==='jump'&&i)await js('startStage('+s+');goToStep('+i+')');
      else if(i){
        if(await js("GAME.done && GAME.si+1==="+i))await click('#b-next');
        else await js('goToStep('+i+')');
      }
      await exercise(s,i,s+'.'+j,guide?guides[s]?.[j]:review[s]?.[j]);
    }
    console.log('stage',s,pass-prev,'/',ids.filter(a=>!a[2]).length);
  }
  console.log({mode,pass,failed});
  if(failed)process.exitCode=1;
}
try{await main()}finally{await call('Browser.close');}
