import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {lessons,validateMail} from '../src/lessons.js';

test('every lesson is directly reachable and all questions have an explanation and valid answer',()=>{
  assert.deepEqual(lessons.map(l=>l.id),Array.from({length:18},(_,i)=>i+1));
  for(const lesson of lessons){
    assert.ok(lesson.title&&lesson.group&&lesson.desc);
    if(lesson.simulator!==undefined){assert.ok([0,1,2,3,4].includes(lesson.simulator));continue;}
    assert.ok(lesson.steps.length>=2);
    for(const step of lesson.steps){assert.ok(step.body&&step.tip);if(step.type==='quiz'){assert.ok(step.choices[step.answer]);assert.ok(step.why);}}
  }
});

test('practice mail cannot pass with an arbitrary real recipient, a missing message, or missing required attachment',()=>{
  const mail={recipient:'teacher@example.invalid',subject:'컴퓨터 수업 연습',body:'안녕하세요. 연습 과제를 제출합니다.',file:null};
  assert.equal(validateMail(mail), '');
  assert.notEqual(validateMail({...mail,recipient:'somebody@gmail.com'}),'');
  assert.notEqual(validateMail({...mail,subject:''}),'');
  assert.notEqual(validateMail({...mail,body:'안녕'}),'');
  assert.notEqual(validateMail(mail,true),'');
  assert.equal(validateMail({...mail,file:{name:'산현중_연습과제.txt'}},true),'');
});

test('adapted original trainer is valid JavaScript and contains no persistent progress storage',()=>{
  const html=readFileSync(new URL('../public/trainer.html',import.meta.url),'utf8');
  const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  assert.ok(scripts.length>=5);
  new vm.Script(scripts.join('\n'));
  assert.equal(/localStorage|sessionStorage|indexedDB/.test(html),false);
  assert.ok(html.includes("type:'trainer-complete'"));
  assert.ok(html.includes("type:'trainer-exit'"));
});
