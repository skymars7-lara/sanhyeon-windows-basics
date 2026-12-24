import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {lessons} from '../src/lessons.js';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('six lessons and a standalone final mission use distinct virtual desktop stages',()=>{
  assert.deepEqual(lessons.map(l=>l.id),[1,2,3,4,5,6,19,17]);
  assert.deepEqual(lessons.map(l=>l.number),Array.from({length:8},(_,i)=>i+1));
  assert.deepEqual([...lessons.map(l=>l.simulator)].sort((a,b)=>a-b),Array.from({length:8},(_,i)=>i));
  for(const lesson of lessons){assert.ok(lesson.title&&lesson.group&&lesson.desc&&lesson.badge);assert.equal(lesson.steps,undefined);}
});

test('trainer loads every extension before starting, with no persistent storage',()=>{
  const html=read('../public/trainer.html');
  const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].map(m=>{
    const source=/src="([^"]+)"/.exec(m[1]);
    return source?read('../public/'+source[1]):m[2];
  });
  new vm.Script(scripts.join('\n'));
  assert.equal(/localStorage|sessionStorage|indexedDB/.test(scripts.join('\n')),false);
  assert.ok(html.includes('src="lab-stages.js')&&html.indexOf('src="lab-stages.js')<html.lastIndexOf('startStage(selectedStage)'));
  assert.ok(html.includes("type:'trainer-complete'"));
  assert.ok(html.includes("type:'trainer-exit'"));
});

test('new missions detect actual operations and added stages have working entry points',()=>{
  const stages=loadBank().slice(0,-1);
  assert.equal(stages.length,8);
  const mission=stages[4].steps;
  assert.equal(mission.length,21);
  assert.equal(mission[7].on('open-win',{app:'explorer'}),true);
  assert.equal(mission[7].on('open-win',{app:'settings'}),false);
  assert.ok(mission.every(q=>!q.review&&q.hint));
  assert.equal(stages[7].steps.length,31);
  assert.equal(new Set(stages[7].steps.map(q=>q.id)).size,31);
  for(const stage of stages.slice(5)){
    assert.equal(typeof stage.init,'function');assert.ok(stage.steps.length>=3);
    for(const step of stage.steps){assert.ok(step.title&&step.text);assert.ok(step.on||step.check);assert.equal(step.quiz,undefined);}
  }
  const search=stages[5].steps.find(q=>q.originalIndex===3);
  assert.equal(search.on('lab',{action:'app-launch',app:'notepad',query:'메모장'}),true);
  assert.equal(search.on('lab',{action:'app-launch',app:'notepad',query:''}),false);
});

test('each unit has a hands-on review and repeated success only awards three stars once',()=>{
  const STAGES=Array.from({length:7},()=>({steps:[]}));
  const stars={};
  const GAME={done:false,si:0,completed:new Set()};
  const context={
    STAGES,GAME,document:{createElement:()=>stars},$:()=>({prepend(){}}),
    labAction:(action,check=()=>true)=>(type,data)=>type==='lab'&&data.action===action&&check(data),
    startStage(){},startStep(){},stepComplete(){GAME.done=true;}
  };
  vm.runInNewContext(read('../public/reviews.js'),context);
  for(const {steps:[step]} of STAGES.filter(s=>s!==STAGES[4])){
    assert.ok(step.review&&step.hint&&step.learn&&step.setup);
    assert.equal(step.on('init',{}),false);
  }
  assert.equal(STAGES[1].steps.length,12);

  GAME.stage=STAGES[0];GAME.step=GAME.stage.steps[0];
  context.stepComplete();
  context.stepComplete();
  GAME.done=false; // revisit the same step with the previous arrow
  context.stepComplete();
  assert.equal(stars.textContent,'★ 3');
});

test('first guide starts on a fresh desktop without any keyboard overlays',()=>{
  const node={append(){},insertBefore(){},after(){},addEventListener(){},classList:{toggle(){}}};
  node.firstElementChild=node;
  const GAME={stage:{id:'lab-screen'},si:0};
  const context={GAME,STAGES:[{},{steps:[]},{},{steps:[{lang:true}]}],
    document:{createElement:()=>node,body:node,addEventListener(){},querySelectorAll:()=>[]},$$:()=>[],
    $:s=>s.includes('.language-board')?null:node,renderButtons(){},
    startStep(){GAME.step={lv:'guide'};}
  };
  vm.runInNewContext(read('../public/coach.js'),context);
  context.startStep();
  assert.equal(GAME.step.lv,'guide');
});

function loadBank(){
  const html=read('../public/trainer.html');
  const definitions=html.slice(html.indexOf('const K = {'),html.indexOf('const LESSONS = ['));
  const node={append(){},addEventListener(){},prepend(){},insertBefore(){}};
  const context=vm.createContext({
    TARGET_NAMES:[],LAB:{routes:{}},APP:{},WM:{},GAME:{},document:{body:node,createElement:()=>node,addEventListener(){}},
    $:()=>node,$$:()=>[],closeAllWins(){},renderButtons(){},startStage(){},startStep(){},stepComplete(){},panelTip(){}
  });
  return vm.runInContext([definitions,read('../public/lab-stages.js'),read('../public/coach.js'),read('../public/capture.js'),read('../public/reviews.js'),read('../public/practice.js'),read('../public/workshop.js'),'STAGES'].join('\n'),context);
}
test('expanded exercises and 45 mixed questions cover all units',()=>{
  const stages=loadBank();
  const pool=stages.slice(0,-1).map(s=>s.steps.filter(q=>q.review));
  const exam=stages.at(-1).steps;
  assert.equal(pool.flat().length,133);
  assert.ok(stages.flatMap(s=>s.steps).every(q=>!['touch','scroll','quiet','wifi','frozen','pack'].includes(q.id)));
  assert.equal(exam.length,45);
  assert.ok(exam.some(q=>q.id==="ports"));
  assert.equal(exam.filter(q=>pool[7].includes(q)).length,6);
  assert.equal(exam.at(-1).title,'가상 노트북 종료');
  for(const name of ['휴지통에서 복원','두 창으로 정리하기','학교 아이디 찾기','새로고침으로 공지 확인'])assert.ok(exam.some(q=>q.title===name));
  assert.equal(new Set(exam).size,45);
  pool.forEach((qs,i)=>{
    assert.equal(qs.length,[14,25,16,20,0,15,12,31][i]);
    if(i===4)return;
    assert.ok(exam.filter(q=>qs.includes(q)).length>=(i===1?6:1));
  });
  for(const tasks of [pool[1],exam]){
    const required=tasks.filter(q=>q.os);
    assert.deepEqual(Array.from(required,q=>q.keys.at(-1).k).sort(),['D','S','Tab']);
    for(const q of required){
      assert.equal(q.on('virtual-shortcut'),false);
      assert.equal(q.on('return'),false);
      assert.equal(q.on('shortcut-return'),true);
    }
  }
  assert.ok(exam.filter(q=>pool[1].includes(q)&&!q.os).length>=6);
  for(const q of [...pool.flat(),...exam]){
    assert.ok(q.title&&q.text&&q.hint&&q.setup,q.title);
    assert.ok(q.on||q.check||q.typing,q.title);
  }
});
test('copy and cut require the right method, selection and destination',()=>{
  const tasks=loadBank()[1].steps.filter(q=>q.review);
  const win={file:'lab-memo',ta:{value:'국어 과학 음악'}};
  const data={win,text:'과학',how:'key'};
  assert.equal(tasks[1].on('copy',data),true);
  assert.equal(tasks[1].on('copy',{...data,text:'음악'}),false);
  assert.equal(tasks[1].on('copy',{...data,how:'menu'}),false);
  const state={};
  data.text='실천';win.ta.value='계획실천';
  tasks[8].on('copy',data,state);
  assert.equal(tasks[8].on('paste',data,state),false);
  tasks[8].on('cut',data,state);
  win.ta.value='실천계획';
  assert.equal(tasks[8].on('paste',data,state),false);
  win.ta.value='계획실천';
  assert.equal(tasks[8].on('paste',data,state),true);
  win.ta.value='준비 완료';
  assert.equal(tasks[10].on('save',data),false);
  assert.equal(tasks[10].on('save',{...data,how:'menu'}),true);
});

const coach=read('../public/coach.js');
const attempt=vm.runInNewContext(coach.slice(coach.indexOf('function shortcutAttempt'),coach.indexOf('const shortcuts='))+';shortcutAttempt');
const winKey={code:'MetaLeft',metaKey:true,isTrusted:true};
const altKey={code:'AltLeft',altKey:true,isTrusted:true};
test('Win+D requires a matching key, hidden page and return in the same attempt',()=>{
  const a=attempt('KeyD');
  a.key(winKey,0);a.leave(100);assert.equal(a.resume(500),false);
  a.hide();a.leave(700);assert.equal(a.resume(900),false);
  a.key(winKey,1000);a.hide();a.leave(1200);
  assert.equal(a.resume(2000),true);
  assert.equal(a.resume(2200),false);
});
test('Alt+Tab accepts a window round trip, never a click, stale modifier or wrong key',()=>{
  for(const key of [winKey,{...altKey,isTrusted:false},{...altKey,repeat:true},altKey]){
    const a=attempt('Tab');
    a.key(key,0);assert.equal(a.resume(20),false);
    a.leave(150);assert.equal(a.resume(1000),key===altKey);
  }
  for(const cancel of [a=>a.release(),a=>a.key({...altKey,code:'KeyX'},80),a=>a.reset()]){
    const a=attempt('Tab');a.key(altKey,0);cancel(a);a.leave(100);assert.equal(a.resume(300),false);
  }
  const expired=attempt('Tab');expired.key(altKey,0);expired.leave(5100);assert.equal(expired.resume(6000),false);
});
test('Windows may release the snipping chord before the capture overlay takes focus',()=>{
  const shift={...winKey,code:'ShiftLeft',shiftKey:true};
  for(const key of ['KeyS','KeyX',null]){
    const a=attempt('KeyS');
    a.key(winKey,0);
    a.key(shift,100);
    if(key)a.release({...shift,code:key});
    a.release({...shift,shiftKey:false});
    a.release({...winKey,metaKey:false});
    a.leave(650);
    assert.equal(a.resume(2200),key==='KeyS');
    assert.equal(a.resume(2300),false);
  }
});
test('snipping requires Win and Shift, and the pasted notice must contain both green rows',()=>{
  for(const shiftKey of [false,true]){
    const a=attempt('KeyS');a.key({...winKey,shiftKey},0);a.leave(100);
    assert.equal(a.resume(1000),shiftKey);
  }
  const src=read('../public/capture.js');
  const matches=vm.runInNewContext(src.slice(src.indexOf('function noticeBands'),src.indexOf('function snipImage'))+';noticeBands');
  const pixels=new Uint8Array(120*40*4);
  for(let i=0;i<pixels.length;i+=4)pixels.set([214,248,235,255],i);
  assert.equal(matches(pixels),false);
  pixels.fill(0,120*4*10,120*4*10+120);
  assert.equal(matches(pixels),false);
  pixels.fill(0,120*4*25,120*4*25+120);
  assert.equal(matches(pixels),true);
  pixels.fill(0,120*4*36);
  assert.equal(matches(pixels),false);
});
