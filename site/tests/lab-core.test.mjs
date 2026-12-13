import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../public/lab-core.js',import.meta.url),'utf8');
function setup(){
  const events=[],nodes={down:{type:'folder'}};
  const context=vm.createContext({APP:{},TB_ICONS:{edge:'chrome-icon'},TB_APPS:[],document:{addEventListener(){}},onTaskbarClick(){},renderButtons(){},startStage(){},N:id=>nodes[id],mk:(parent,item)=>nodes.newfile={id:'newfile',parent,...item},uniqueName:(parent,name)=>name,refreshViews(){},emit:(type,data)=>events.push({type,...data}),openWin:(app,opts)=>({app,...opts}),openExplorer:folder=>({app:'explorer',folder})});
  vm.runInContext(source+'\nglobalThis.labTest=LAB;',context);
  return {lab:context.labTest,nodes,events};
}
test('desktop reset drops account and draft state and closes the virtual Start menu',()=>{
  const {lab}=setup();let removed=false;
  lab.state.signedIn=true;lab.state.mailDraft={body:'old'};lab.startMenu={remove(){removed=true;}};
  lab.reset();assert.equal(removed,true);assert.equal(lab.startMenu,null);assert.equal(lab.state.signedIn,false);assert.equal(lab.state.mailDraft,undefined);assert.equal(lab.state.volume,0);
});
test('downloads create virtual files before notifying the lesson',()=>{
  const {lab,nodes,events}=setup();const file=lab.download('연습.txt','연습 내용');
  assert.equal(file.parent,'down');assert.equal(nodes.newfile.content,'연습 내용');assert.equal(lab.state.lastDownloadId,file.id);assert.equal(events.at(-1).action,'download');assert.equal(events.at(-1).id,file.id);
});
test('Start search launches the chosen app and reports the typed query',()=>{
  const {lab,events}=setup();lab.state.startQuery='메모장';assert.equal(lab.launch('notepad').app,'notepad');
  assert.equal(events.at(-1).query,'메모장');assert.equal(events.at(-1).action,'app-launch');assert.equal(lab.launch('explorer').folder,'docs');
});

