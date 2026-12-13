import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {lessons} from '../src/lessons.js';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('all 18 freely selected lessons use distinct virtual desktop stages',()=>{
  assert.deepEqual(lessons.map(l=>l.id),Array.from({length:18},(_,i)=>i+1));
  assert.deepEqual([...lessons.map(l=>l.simulator)].sort((a,b)=>a-b),Array.from({length:18},(_,i)=>i));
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
  assert.ok(html.lastIndexOf('src="lab-stages.js"')<html.lastIndexOf('startStage(selectedStage)'));
  assert.ok(html.includes("type:'trainer-complete'"));
  assert.ok(html.includes("type:'trainer-exit'"));
});

test('new missions detect actual operations and added stages have working entry points',()=>{
  const originalTasks=Array.from({length:6},(_,i)=>({t:`작업 ${i+1}`,test:()=>i===0}));
  const context=vm.createContext({LAB:{},WM:{},STAGES:Array.from({length:5},()=>({steps:[{checklist:originalTasks}]})),document:{querySelector(){return null;}}});
  vm.runInContext(read('../public/lab-stages.js'),context);
  const stages=context.STAGES;
  assert.equal(stages.length,18);
  assert.equal(stages[4].steps.length,10);
  assert.equal(stages[4].steps[0].check(),true);
  assert.equal(stages[4].steps[1].check(),false);
  for(const stage of stages.slice(5)){
    assert.equal(typeof stage.init,'function');assert.ok(stage.steps.length>=3);
    for(const step of stage.steps){assert.ok(step.title&&step.text);assert.ok(step.on||step.check);assert.equal(step.quiz,undefined);}
  }
  const search=stages[6].steps.at(-1);
  assert.equal(search.on('lab',{action:'app-launch',app:'notepad',query:'메모장'}),true);
  assert.equal(search.on('lab',{action:'app-launch',app:'notepad',query:''}),false);
  const attach=stages[14].steps.find(s=>s.title==='파일 선택 창에서 찾기');
  assert.equal(attach.on('lab',{action:'mail-attach',id:'lab-report'}),true);
  assert.equal(attach.on('lab',{action:'mail-attach',id:'wrong-file'}),false);
});
