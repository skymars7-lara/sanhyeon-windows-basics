// Run against a locally served trainer with Chrome. Native OS shortcuts are checked separately.
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const origin=process.env.SCHOOL_URL||'http://127.0.0.1:4173/';
const dir=mkdtempSync(join(tmpdir(),'lesson-qa-'));
const chrome=spawn(process.env.CHROME||join(process.env.LOCALAPPDATA,'Google/Chrome/Application/chrome.exe'),
  ['--headless','--disable-gpu','--disable-extensions','--no-first-run','--disable-background-networking','--user-data-dir='+dir,'--remote-debugging-pipe','--window-size=1280,800','about:blank'],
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
    windowsVirtualKeyCode:letter?k.toUpperCase().charCodeAt(0):({Enter:13,Delete:46,F2:113,End:35,Home:36,Escape:27})[k]};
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
const address=url=>()=>submit(lab('address'),url);
const end=()=>key('End',2);
const edit=text=>flow(ta,end,()=>insert(text));
const menu=cmd=>flow('[data-note='+(cmd==='save'?'file':'edit')+']',tid('note-'+cmd));
const turn=()=>wait(100);
const newFolder=name=>flow('[data-cmd=new]',tid('new-folder'),turn,()=>submit('.ren',name));
const rename=(s,name)=>flow(s,()=>key('F2'),turn,()=>submit('.ren',name));
const saveAs=name=>flow('[data-m=file]',tid('hwp-saveas'),turn,()=>fill('.sa-name',name),tid('sa-save'));
const restore=id=>flow(nav('trash'),()=>right(file(id)),tid('m-restore'));
const cutTo=(id,folder,...path)=>flow(file(id),press('x'),nav(folder),...path,press('v'),()=>wait(180));
const search=()=>submit(lab('search'),'산현중 도서관 이용 시간');
const official=lab('official-result'),source=lab('source-copy');
const joinAccount=flow(()=>fill(lab('join-name'),'산현냥이'),lab('join-agree'),lab('join-submit'));
const accountLink='[data-url="https://accounts.google.com"]';
const login=flow(()=>fill(lab('login-email'),'practice@example.invalid'),()=>fill(lab('login-password'),'Hello123!'),lab('login-submit'));
const account=lab('account-open'),logout=flow(account,'.lab-profile '+lab('logout'));
const recipient='teacher@example.invalid';
const mail=(name,text)=>()=>fill('[data-mail-'+name+']',text);
const to=mail('recipient',recipient),subject=mail('subject','컴퓨터 수업 연습'),body=mail('body','선생님 안녕하세요. 컴퓨터 수업 연습입니다.');
const compose=act('mail-compose'),send=act('mail-send'),sent=act('mail-sent'),message=act('mail-open-message');
const pick=(s,folder='docs',id='lab-report')=>flow(s,'[data-folder='+folder+']',...(id==='pres'? [()=>clickText('[data-file]','최종과제')]:[]),id==='sample'?()=>clickText('[data-file]','과제양식.txt'):'[data-file='+id+']','.wb.pri',turn);
async function clickText(selector,str){
 const idx=await js(`[...document.querySelectorAll(${quote(selector)})].findIndex(el=>el.innerText.includes(${quote(str)}))`);
 if(idx<0)throw Error('missing '+str);
 await click(selector+':nth-child('+(idx+1)+')');
}
const attach=pick(act('mail-attach')),assign=act('assignment-open'),upload=act('assignment-upload'),handIn=act('assignment-submit');
const drive=pick(act('drive-upload')),share='[data-drive-share]',viewer=flow(()=>fill('[data-share-email]',recipient),act('share-save'));
const sound=flow(()=>field(lab('output'),'스피커'),lab('mute'),()=>field(lab('volume'),'40'));
const wifi=flow('[data-setting-tab=network]',lab('wifi'),lab('network-connect'));
const size=flow('[data-setting-tab=display]',()=>field(lab('text-size'),'120'));
const downloads=flow(tb('explorer'),nav('down'));
const lang='.language-board [data-code=Lang1]';
const type=letters=>async()=>{for(const l of letters)await key(l);await wait(650)};
const minimize=flow(cap('min'),tb('explorer')),openMemo=flow(()=>right(file('memo')),tid('m-open')),drop=()=>drag(file('doodle'),file('trash'));
const review={
5:[app('파일 탐색기','explorer'),file('trash'),tb('explorer'),minimize,app('메모장','notepad')],
0:[openFile('lab-memo'),cap('max'),tb('explorer'),openMemo,drop],
3:[lang,type('fj'),type('rk'),type('hi'),type('fj')],
1:[flow(ta,press('a'),press('c')),flow(()=>select('과학'),press('c')),flow(()=>select('도서관'),menu('copy')),flow(ta,end,press('v')),flow(()=>select('★'),press('v')),flow(()=>select('임시'),press('x')),flow(()=>select('취소'),menu('cut')),flow(()=>select('산현중'),press('c'),end,press('v')),flow(()=>select('실천'),press('x'),end,press('v')),flow(()=>select('독서록'),press('x'),end,press('v')),menu('save'),flow(ta,press('s'))],
2:[rename(file('lab-report'),'복습.txt'),newFolder('수행평가'),flow(nav('down'),cutTo('letter','docs')),flow(nav('down'),file('game'),()=>key('Delete')),restore('diary')],
6:[flow(edit('오늘의 기록'),press('s')),openFile('lab-report'),edit('나는 컴퓨터를 배운다.'),flow(edit('과학'),menu('save')),flow(edit('국어'),press('s'))],
7:[flow(lab('tab-new'),address('goedu.kr')),address('goedu.kr'),lab('tab-new'),lab('back'),'.lab-tab.active [data-close-tab]'],
8:[flow(search,official),search,official,source,flow(search,official,source)],
9:[login,address('goedu.kr'),joinAccount,accountLink,flow(joinAccount,accountLink,login)],
10:[logout,login,account,cap('close'),flow(logout,cap('close'))],
11:[flow(lab('download'),downloads,()=>dbl(icon('산현중_연습과제.txt'))),lab('download'),downloads,flow(icon('메모.txt'),press('x'),nav('docs'),press('v'),()=>wait(180)),drive],
12:[flow(message,act('mail-reply'),mail('body','준비했습니다'),send),to,subject,send,sent],
13:[flow(message,act('mail-download')),flow(to,subject,body),attach,send,flow(compose,to,subject,body,attach,send)],
14:[flow(assign,pick(act('assignment-attach')),upload,handIn),act('assignment-sample'),pick(act('assignment-attach'),'down','sample'),upload,handIn],
15:[flow(drive,share,viewer),drive,'[data-drive-file]',share,viewer],
16:[sound,app('설정','settings'),sound,wifi,size],
4:[flow(compose,to,subject,body,attach,send,logout),flow(tb('explorer'),nav('docs'),newFolder('최종과제')),cutTo('pres','docs',()=>dbl(icon('최종과제'))),flow(openFile('pres'),edit('끝!'),press('s')),flow(to,subject,body,pick(act('mail-attach'),'docs','pres'),send)]
};
const wheel=(selector,modifiers,deltaY,n)=>async()=>{
  const p=await pos(selector);
  for(let i=0;i<n;i++)await mouse('mouseWheel',p,{modifiers,deltaX:0,deltaY});
  await wait(130);
};
const deleteItem=id=>flow(file(id),()=>key('Delete'));
const folders=()=>dbl(icon('수행평가'));
const guides={
  5:review[5].slice(1),
  0:[file('trash'),openFile('f_hw'),cap('max'),cap('min'),tb('explorer'),cap('close'),openMemo,drop,
    flow(openFile('f_tr'),openFile('map')),flow(cap('max'),cap('close')),
    flow(()=>drag(file('junk'),file('trash')),openFile('f_hw'),cap('max'))],
  3:[type('fj'),type('rk'),lang,type('hi')],
  1:[ta,press('a'),press('c'),flow(ta,end,()=>key('Enter'),press('v')),flow(ta,press('z')),flow(ta,press('y')),
    flow(()=>select('바나나'),press('x')),flow(ta,()=>key('Home',2),press('v')),menu('save'),flow(ta,press('s')),
    wheel('.ph-body',2,-120,5),wheel('.ph-body',2,120,5),wheel('.pano-body',8,1000,6),
    null,null,null,flow('.snip-paper button',press('v')),press('s'),flow(nav('pics'),openFile('snips'),openFile('notice-png')),
    flow(ta,press('z')),flow(()=>select('숙제: 수학 익힘책 23쪽','.win.inactive textarea'),press('c'),'.win.inactive textarea',press('v'),press('s'))],
  2:[tb('explorer'),nav('down'),file('cat'),nav('docs'),newFolder('수행평가'),flow(nav('down'),file('form'),press('c')),
    flow(nav('docs'),folders,press('v'),()=>wait(180)),flow(nav('down'),cutTo('letter','docs')),
    flow(folders,()=>dbl(icon('수행평가_양식.hwp')),edit('산현중')),saveAs('수행평가_완성'),flow(edit('수행평가'),press('s')),
    flow(edit('작성 완료'),cap('close'),tid('ask-save')),rename(icon('수행평가_완성.hwp'),'수행평가_제출용.hwp'),
    flow(nav('down'),deleteItem('game')),restore('diary'),flow(nav('trash'),deleteItem('game'),tid('perm-yes')),
    flow(nav('down'),cutTo('book','docs',openFile('f_kor'))),flow(nav('docs'),openFile('f_sci'),newFolder('실험보고서')),
    flow(nav('docs'),openFile('intro'),edit('저는 학생입니다.'),saveAs('자기소개_최종')),
    flow(tb('explorer'),nav('pics'),newFolder('체험학습'),nav('down'),cutTo('cat','pics',()=>dbl(icon('체험학습'))),nav('down'),deleteItem('ad'))],
  6:[openFile('lab-report'),edit('나는 컴퓨터를 배운다.'),flow(ta,press('s')),openFile('lab-report')],
  7:[tb('chrome'),address('goedu.kr'),lab('tab-new'),address('google.com'),lab('back'),'.lab-tab.active [data-close-tab]'],
  8:[search,official,source],
  9:[address('goedu.kr'),joinAccount,accountLink],
  10:[login,account,'.lab-profile '+lab('logout'),cap('close')],
  11:[lab('download'),downloads,()=>dbl(icon('산현중_연습과제.txt'))],
  12:[compose,to,subject,body,send,sent],
  13:[compose,flow(to,subject,body),attach,send,sent],
  14:[assign,...review[14].slice(1)],
  15:review[15].slice(1),
  16:review[16].slice(1),
  4:[review[4][1],flow(nav('down'),review[4][2]),review[4][3],flow(cap('close'),restore('p1')),flow(nav('down'),deleteItem('sus')),cap('close'),compose,review[4][4],sent,logout]
};
if(process.argv[2]==='jump'){
  guides[1][1]=flow(ta,press('a'));
  guides[1][4]=flow(ta,press('z'));
  guides[1][5]=flow(ta,press('y'));
  guides[2][8]=flow(()=>dbl(icon('수행평가_양식.hwp')),edit('산현중'));
  guides[4][1]=review[4][2];
  guides[4][3]=restore('p1');
}
let pass=0,failed=0;
async function wrongAnswers(){
  const cases=[
    [5,0,app('메모장','notepad')],[0,0,file('lab-memo')],[3,2,type('fj')],
    [1,1,flow(()=>select('음악'),press('c'))],
    [1,5,flow(()=>select('임시'),press('c'))],
    [1,8,flow(()=>select('실천'),press('c'),end,press('v'))],
    [1,10,flow(ta,press('s'))],[1,11,menu('save')],
    [2,0,rename(file('lab-report'),'다른이름.txt')],
    [6,3,flow(edit('과학'),press('s'))],[7,0,address('goedu.kr')],
    [8,0,search],[9,0,flow(()=>fill(lab('login-email'),'practice@example.invalid'),()=>fill(lab('login-password'),'incorrect'),lab('login-submit'))],
    [10,0,cap('close')],[11,0,lab('download')],[12,0,flow(message,act('mail-reply'),mail('body','확인'),send)],
    [13,4,flow(compose,to,subject,mail('body','확인'),attach,send)],
    [14,0,flow(assign,pick(act('assignment-attach')),upload)],
    [15,0,flow(drive,share,()=>field('[data-share-role]','editor'),viewer)],
    [16,0,flow(()=>field(lab('volume'),'40'))],
    [4,4,flow(to,subject,mail('body','확인'),pick(act('mail-attach'),'docs','pres'),send)]
  ];
  for(const [s,j,action] of cases){
    await js('startStage('+s+');goToStep(GAME.stage.steps.findIndex(q=>q.review)+'+j+')');
    await flow(action)();
    await wait(120);
    if(await js("GAME.done||GAME.completed.size||document.querySelector('.stars-earned').textContent!=='★ 0'"))throw Error('False positive '+s+'.'+j);
  }
  console.log('Wrong answers rejected:',cases.length);
}
async function exercise(stage,index,id,action){
  const title=await js("GAME.step.title");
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
async function main(){
  await open();
  const units=process.argv.slice(3).length?process.argv.slice(3).map(Number):[5,0,3,1,2,6,7,8,9,10,11,12,13,14,15,16,4];
  const mode=process.argv[2]||'review';
  if(mode==='negative')return wrongAnswers();
  if(mode==='final'){
    // In this throwaway tab, exercise every eligible item in the final trainer, including both final-only items.
    await js("finalTest.steps=[...STAGES.slice(0,17).flatMap(s=>s.steps.filter(q=>q.review&&!q.os)),...finalQuestions];startStage(17)");
    const all=await js("finalTest.steps.map(q=>[STAGES.slice(0,17).findIndex(s=>s.steps.includes(q)),STAGES.slice(0,17).flatMap(s=>[s.steps.filter(x=>x.review).indexOf(q)]).find(i=>i>=0)])");
    for(const [i,[s,j]] of all.entries()){
      if(i){
        if(await js("GAME.done && GAME.si+1==="+i))await click('#b-next');
        else await js('goToStep('+i+')');
      }
      await exercise(17,i,'final '+s+'.'+j,s<0?(i===all.length-1?press('s'):press('v')):review[s][j]);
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
      await exercise(s,i,s+'.'+j,guide?guides[s][j]:review[s][j]);
    }
    console.log('stage',s,pass-prev,'/',ids.filter(a=>!a[2]).length);
  }
  console.log({mode,pass,failed});
  if(failed)process.exitCode=1;
}
try{await main()}finally{await call('Browser.close');}
