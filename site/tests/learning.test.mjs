import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {lessons} from '../src/lessons.js';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('all 17 freely selected lessons use distinct virtual desktop stages',()=>{
  assert.deepEqual(lessons.map(l=>l.id),Array.from({length:17},(_,i)=>i+1));
  assert.deepEqual([...lessons.map(l=>l.simulator)].sort((a,b)=>a-b),Array.from({length:17},(_,i)=>i));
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
  const originalTasks=Array.from({length:6},(_,i)=>({t:`작업 ${i+1}`,test:()=>i===0}));
  const context=vm.createContext({LAB:{},WM:{},STAGES:Array.from({length:5},()=>({steps:[{checklist:originalTasks}]})),document:{querySelector(){return null;}}});
  vm.runInContext(read('../public/lab-stages.js'),context);
  const stages=context.STAGES;
  assert.equal(stages.length,17);
  assert.equal(stages[4].steps.length,10);
  assert.equal(stages[4].steps[0].check(),true);
  assert.equal(stages[4].steps[1].check(),false);
  for(const stage of stages.slice(5)){
    assert.equal(typeof stage.init,'function');assert.ok(stage.steps.length>=3);
    for(const step of stage.steps){assert.ok(step.title&&step.text);assert.ok(step.on||step.check);assert.equal(step.quiz,undefined);}
  }
  const search=stages[5].steps.at(-1);
  assert.equal(search.on('lab',{action:'app-launch',app:'notepad',query:'메모장'}),true);
  assert.equal(search.on('lab',{action:'app-launch',app:'notepad',query:''}),false);
  const attach=stages[13].steps.find(s=>s.title==='파일 선택 창에서 찾기');
  assert.equal(attach.on('lab',{action:'mail-attach',id:'lab-report'}),true);
  assert.equal(attach.on('lab',{action:'mail-attach',id:'wrong-file'}),false);
});

test('each unit has a hands-on review and repeated success only awards three stars once',()=>{
  const STAGES=lessons.map(()=>({steps:[]}));
  const stars={};
  const GAME={done:false,si:0,completed:new Set()};
  const context={
    STAGES,GAME,document:{createElement:()=>stars},$:()=>({prepend(){}}),
    labAction:(action,check=()=>true)=>(type,data)=>type==='lab'&&data.action===action&&check(data),
    startStage(){},startStep(){},stepComplete(){GAME.done=true;}
  };
  vm.runInNewContext(read('../public/reviews.js'),context);
  for(const {steps:[step]} of STAGES){
    assert.ok(step.review&&step.hint&&step.learn&&step.setup);
    assert.equal(step.on('init',{}),false);
  }
  GAME.step=STAGES[15].steps[0];
  const share={action:'share',fileId:'lab-report',audience:'specific'};
  assert.equal(GAME.step.on('lab',{...share,role:'editor'}),false);
  assert.equal(GAME.step.on('lab',{...share,role:'viewer'}),true);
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
    document:{createElement:()=>node,body:node},$$:()=>[],
    $:s=>s.includes('.language-board')?null:node,renderButtons(){},
    startStep(){GAME.step={lv:'guide'};}
  };
  vm.runInNewContext(read('../public/coach.js'),context);
  context.startStep();
  assert.equal(GAME.step.lv,'guide');
});
