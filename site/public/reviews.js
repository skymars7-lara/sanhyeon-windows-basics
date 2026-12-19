// Each review starts from its own virtual desktop, including when opened directly.
const web=url=>()=>LAB.startBrowser('https://'+url);
const task=(title,text,hint,setup,on,learn)=>({title,text,hint,setup,on,learn});
const reviews=[
  task('두 번 눌러 열기','바탕 화면에서 <b>연습메모.txt</b>를 열어 주세요.','파일 위에서 왼쪽 버튼을 빠르게 두 번 눌러요.',null,(t,d)=>t==='open'&&d.id==='lab-memo','한 번은 선택, 두 번은 열기예요.'),
  task('문장 복사하기','메모장의 글을 전부 선택하고 복사하세요.','글자 칸을 클릭하고 Ctrl+A, Ctrl+C 순서로 눌러요.',()=>openNode('lab-memo'),(t,d)=>t==='copy'&&d.win.file==='lab-memo'&&d.text===N('lab-memo').content,'전체 선택과 복사를 연결했어요.'),
  task('파일 이름 바꾸기','문서 폴더의 연습과제 파일 이름을 <b>복습.txt</b>로 바꿔 보세요.','파일을 선택하고 F2를 눌러요. 확장자 .txt는 한 번만 남겨요.',()=>openExplorer('docs'),(t,d)=>t==='rename'&&d.id==='lab-report'&&d.name==='복습.txt','파일 형식을 유지하면서 이름을 바꿨어요.'),
  task('영어로 바꾸기','화면 키보드에서 한글을 영어로 바꾸는 키를 찾아 눌러 보세요.','긴 스페이스 바의 바로 오른쪽을 보세요.',()=>{language.setup();$('.language-board .next').classList.remove('next');$('.language-board b').hidden=true;},t=>t==='lang','한/영 키로 입력 언어를 바꿨어요.'),
  task('마지막 배달','문서 폴더의 <b>산현중_연습과제.txt</b>를 <b>teacher@example.invalid</b>에 첨부해 보내고 로그아웃하세요.','편지쓰기 → 주소·제목·내용 입력 → 파일 첨부 → 보내기 → 계정 → 로그아웃',web('mail.google.com'),(t,d)=>t==='lab'&&d.action==='logout'&&LAB.state.lastSent?.attachments.some(a=>a.id==='lab-report'),'과제 전송과 공용 노트북 정리까지 마쳤어요.'),
  task('시작 메뉴 탐험','시작 메뉴에서 <b>파일 탐색기</b>를 검색해 실행해 보세요.','시작 버튼을 누르고 파일 탐색기를 입력한 뒤 결과를 클릭해요.',null,labAction('app-launch',d=>d.app==='explorer'&&d.query.replaceAll(' ','')==='파일탐색기'),'검색으로 원하는 앱을 찾았어요.'),
  task('메모를 남겨요','열린 문서에 <b>오늘의 기록</b>을 입력하고 저장하세요.','메모장 글자 칸을 누르고 입력한 뒤 Ctrl+S를 눌러요.',()=>openNode('lab-report'),(t,d)=>t==='save'&&d.id==='lab-report'&&d.content.includes('오늘의 기록'),'저장한 글은 파일에 남아요.'),
  task('새 탭으로 이동','새 탭을 열고 <b>goedu.kr</b>로 이동하세요.','＋를 누른 뒤 주소창에 주소를 입력하고 Enter를 눌러요.',web('google.com'),labAction('navigate',d=>LAB.browserWindow().chrome.active>0&&LAB.browserHelpers.host(d.url)==='goedu.kr'),'첫 페이지를 남긴 채 다른 사이트를 열었어요.'),
  task('광고와 안내 구별하기','<b>산현중 도서관</b>을 검색하고 학교 공식 안내를 찾아 여세요.','광고 표시와 결과 아래의 출처 주소를 살펴보세요.',web('google.com'),labAction('open-result',d=>LAB.browserHelpers.host(d.url)==='school.example.invalid'&&/산현중.*도서관/.test(LAB.state.searchText)),'제목과 출처를 모두 확인했어요.'),
  task('내 아이디로 들어가기','화면에 적힌 연습 ID와 PW만 사용해 로그인하세요.','이메일 주소 전체가 ID예요. 비밀번호는 대소문자를 구분해요.',web('accounts.google.com'),labAction('login'),'가입한 계정에 다시 들어가는 것이 로그인이에요.'),
  task('다음 사람을 위해','공용 노트북을 돌려주기 전에 Gmail에서 로그아웃하세요.','오른쪽 위 계정 버튼을 눌러 로그아웃을 찾아요.',web('mail.google.com'),labAction('logout'),'창을 닫기 전에 계정에서 나왔어요.'),
  task('내려받은 파일 찾기','학교 안내에서 연습과제를 내려받고 그 파일을 열어 보세요.','다운로드를 누르고 탐색기에서 다운로드 폴더를 찾아요.',web('school.example.invalid/library'),(t,d)=>t==='open'&&!!LAB.state.lastDownloadId&&d.id===LAB.state.lastDownloadId,'다운로드한 파일의 위치를 찾았어요.'),
  task('선생님께 답장','받은편지함에서 선생님 편지를 열고 답장으로 <b>준비했습니다</b>를 보내세요.','편지 제목 → 답장 → 내용 입력 → 보내기',web('mail.google.com'),labAction('mail-send',d=>d.mail.subject.startsWith('Re:')&&d.mail.body.includes('준비했습니다')),'답장으로 대화를 이어 갔어요.'),
  task('안내 파일 받기','받은 편지에 첨부된 <b>수업안내.txt</b>를 내려받으세요.','선생님의 편지를 열고 클립 표시 옆의 다운로드를 눌러요.',web('mail.google.com'),labAction('mail-download'),'받은 파일은 다운로드 폴더에서 찾아요.'),
  task('과제 제출 확인','교실 과제를 열고 문서의 <b>산현중_연습과제.txt</b>를 제출하세요.','파일 추가 → 문서 → 파일 선택 → 열기 → 업로드 → 제출',web('classroom.google.com'),labAction('assignment-submit',d=>d.id==='lab-report'),'업로드한 다음 최종 제출까지 했어요.'),
  task('보기만 허용하기','문서의 연습과제 파일을 올리고 <b>teacher@example.invalid</b>에 보기 권한만 주세요.','공유에서 뷰어와 제한됨을 고르고 저장해요.',web('drive.google.com'),labAction('share',d=>d.fileId==='lab-report'&&d.role==='viewer'&&d.audience==='specific'),'필요한 사람에게만 보기 권한을 줬어요.'),
  task('소리를 되찾아라','출력을 스피커로 바꾸고 음소거를 풀어 볼륨을 <b>40%</b>로 맞추세요.','소리 설정에서 장치와 체크 표시를 확인해요. 슬라이더를 누르고 방향키로 조절할 수 있어요.',()=>{LAB.state.output='헤드폰';openWin('settings',{max:true});},labAction('sound-change',()=>LAB.state.output==='스피커'&&!LAB.state.muted&&LAB.state.volume===40),'소리 문제를 스스로 해결했어요.')
];
// One fresh document per item. Passing requires an editing action, not just a matching string.
function editTask(title,text,initial,action,part,answer,how){
  const verb={copy:'복사',cut:'잘라내기',paste:'붙여넣기',save:'저장'}[action];
  const hint=action==='save'?(how==='menu'?'파일 → 저장':'Ctrl+S'):
    (action==='paste'?'붙일 자리에 커서를 놓고 Ctrl+V를 눌러요.': '필요한 글만 끌어 선택한 뒤 '+(how==='menu'?'편집 메뉴에서 '+verb+'를 눌러요.':action==='cut'?'Ctrl+X를 눌러요.':'Ctrl+C를 눌러요.'));
  return task(title,text,hint,()=>{
    N('lab-memo').content=initial;
    const w=openWin('notepad',{file:'lab-memo',max:true});
    if(action==='paste')noteClip=part;
    if(action==='save'){w.ta.value+=' 완료';setMod(w,true);}
  },(t,d)=>{
    if(t!==action||d.win?.file!=='lab-memo')return false;
    const correct=(!how||how===d.how)&&(action==='save'||d.text===part)&&d.win.ta.value===answer;
    if(!correct)panelTip('선택한 글자, 위치와 사용한 방법을 확인해요. 다시 도전으로 처음 상태로 돌아갈 수 있어요.');
    return correct;
  },verb+' 성공! '+({copy:'원래 글은 그대로 남아 있어요.',cut:'잘라낸 글은 클립보드로 옮겨졌어요.',paste:'커서를 둔 곳에 글이 들어갔어요.',save:'제목 앞의 별표가 사라졌어요.'})[action]);
}
function transferTask(title,initial,action,part,answer,text){
  return task(title,text,'글을 선택하고 '+(action==='copy'?'Ctrl+C':'Ctrl+X')+' → 붙일 곳을 클릭 → Ctrl+V',()=>{
    N('lab-memo').content=initial;
    openWin('notepad',{file:'lab-memo',max:true});
  },(t,d,flags)=>{
    if(d.win?.file!=='lab-memo')return false;
    if(t==='copy'||t==='cut')flags.selected=t===action&&d.text===part;
    if(t!=='paste')return false;
    if(flags.selected&&d.text===part&&d.win.ta.value===answer)return true;
    panelTip('원본을 남길지 옮길지, 어느 위치에 붙일지 다시 살펴보세요.');
    return false;
  },action==='copy'?'원본을 남기고 원하는 곳에 한 번 더 넣었어요.':'원래 자리에서 새 자리로 글을 옮겼어요.');
}
const editSet=[
  reviews[1],
  editTask('한 단어만 복사','<b>과학</b> 두 글자만 선택하고 Ctrl+C로 복사하세요.','국어 과학 음악','copy','과학','국어 과학 음악','key'),
  editTask('편집 메뉴로 복사','<b>도서관</b>만 선택해 편집 메뉴로 복사하세요.','장소는 도서관','copy','도서관','장소는 도서관','menu'),
  editTask('끝에 붙여넣기','복사해 둔 <b>연필</b>을 문장 맨 뒤에 붙여넣으세요.','준비물은 ','paste','연필','준비물은 연필'),
  editTask('빈칸 채우기','별표 하나만 선택하고 복사해 둔 <b>월요일</b>을 붙여넣으세요.','발표는 ★입니다.','paste','월요일','발표는 월요일입니다.'),
  editTask('잘라내기로 정리','<b>임시</b>만 Ctrl+X로 잘라내세요.','임시발표자료','cut','임시','발표자료','key'),
  editTask('메뉴로 잘라내기','<b>취소</b>만 선택하고 편집 메뉴에서 잘라내세요.','체험학습취소','cut','취소','체험학습','menu'),
  transferTask('두 줄에 같은 이름','산현중\n학교명:','copy','산현중','산현중\n학교명:산현중','첫 줄 <b>산현중</b>을 복사해서 둘째 줄의 : 바로 뒤에 붙여넣으세요.'),
  transferTask('순서 바꾸기','실천계획','cut','실천','계획실천','앞의 <b>실천</b>을 잘라 맨 뒤에 붙여 <b>계획실천</b>으로 만드세요.'),
  transferTask('다른 줄로 옮기기','제목:독서록\n과제:','cut','독서록','제목:\n과제:독서록','첫 줄의 <b>독서록</b>을 잘라 둘째 줄의 : 뒤로 옮기세요.'),
  editTask('파일 메뉴로 저장','수정된 메모를 <b>파일 메뉴</b>로 저장하세요.','준비','save','','준비 완료','menu'),
  editTask('키보드로 저장','이번에는 <b>Ctrl+S</b>로 수정된 메모를 저장하세요.','과제','save','','과제 완료','key')
];
function reviewStep(problem,i){
  return {...problem,review:true,lang:i===3,lv:'real',allowHint:true,setup(){
    setupBoard();LAB.seed({signedIn:i!==9});problem.setup?.();
  }};
}
STAGES.forEach((stage,i)=>{
  const problems=i===1?editSet:[reviews[i]];
  stage.steps.push(...problems.map(problem=>reviewStep(problem,i)));
});
const finalQuestions=[];
for(const view of ['slide','save']){
  const paste=view==='slide';
  finalQuestions.push(reviewStep(task(paste?'발표 자료 완성':'캡처 파일 남기기',
    paste?'클립보드에 있는 안내 그림을 슬라이드에 붙여넣으세요.':'캡처 도구에 열린 그림을 파일로 저장하세요.',
    paste?'Ctrl+V':'저장 버튼 또는 Ctrl+S',()=>openWin('snip',{view,heading:paste?'발표 자료':'캡처 도구',max:true}),
    t=>t===(paste?'snip-paste':'snip-save'),paste?'그림을 다시 사용했어요.':'나중에 쓸 파일을 남겼어요.')));
}
const finalTest={id:'final-test',name:'종합 실습 테스트',steps:finalQuestions,init(){}};
STAGES.push(finalTest);
const stars=document.createElement('span');
stars.className='stars-earned';
$('#topbar').prepend(stars);
let score=0;
const begin=startStage;
startStage=function(i){
  GAME.completed=new Set();GAME.reviewOnly=false;score=0;stars.textContent='★ 0';
  begin(i);
};
const complete=stepComplete;
stepComplete=function(){
  if(GAME.done)return;
  complete();
  if(GAME.step.review)$('#review').disabled=true;
  const reward=GAME.step.review?3:1;
  const earned=GAME.completed.has(GAME.si)?0:reward;
  GAME.completed.add(GAME.si);
  if(GAME.step.review&&GAME.stage.steps.length>1)updateTestCount();
  score+=earned;
  stars.textContent='★ '+score;
  $('#p-success .big').textContent=(GAME.step.review?'복습 성공!':'미션 성공!')+(earned?'  ★ +'+earned:'');
  const last=GAME.si===GAME.stage.steps.length-1;
  const next=$('#b-next');
  const missing=()=>GAME.stage.steps.findIndex((s,i)=>s.review&&!GAME.completed.has(i));
  if(GAME.step.review){
    next.textContent=missing()<0?(GAME.stage===finalTest?'결과 보기':'단원 완료'):last?'남은 문제 풀기 ▶':'다음 문제 ▶';
  }else if(GAME.stage.steps[GAME.si+1]?.review)next.textContent='실습 테스트 '+GAME.stage.steps.filter(s=>s.review).length+'문제 ▶';
  next.onclick=()=>{
    if(!last&&!GAME.step.review)return nextStep();
    if(!last&&missing()>=0&&!GAME.completed.has(GAME.si+1))return nextStep();
    if(missing()>=0)return goToStep(missing());
    if(parent!==window){
      parent.postMessage({type:'trainer-complete',score,reviewOnly:GAME.reviewOnly},location.origin);
    }else nextStep();
  };
};
$('#review').onclick=()=>{
  if(WM.modal)return;
  if(GAME.step.review){if(!GAME.done)startStep();return;}
  gmodal('<h3>실습 테스트에 도전할까요?</h3><p>지금 실습 화면을 정리하고 새 문제를 열어요. 한 문제를 해결할 때마다 별 3개를 받아요!</p><div class="row"><button class="pbtn" data-m="stay">계속 연습</button><button class="pbtn main" data-m="go">테스트 시작</button></div>',{go(){
    goToStep(GAME.stage.steps.findIndex(s=>s.review));
  }});
};
const showStep=startStep;
startStep=function(){
  showStep();
  $('#review').textContent=GAME.step.review?'다시 도전':'실습 테스트';
  $('#review').disabled=false;
  $('#prev-step').disabled=GAME.si===0;
  $('#next-step').disabled=GAME.si===GAME.stage.steps.length-1;
  updateTestCount();
};
function updateTestCount(){
  const count=GAME.stage.steps.filter(s=>s.review).length;
  if(GAME.step.review&&count>1){
    const number=GAME.si-GAME.stage.steps.findIndex(s=>s.review)+1;
    const solved=GAME.stage.steps.filter((s,i)=>s.review&&GAME.completed.has(i)).length;
    $('#p-lvl').textContent='실습 테스트';
    $('#p-count').textContent=number+' / '+count+'문제 · '+solved+'개 성공';
  }else if(GAME.reviewOnly){
    $('#p-count').textContent='별 3개 도전';
  }

};

$('#prev-step').onclick=()=>goToStep(GAME.si-1);
$('#next-step').onclick=()=>goToStep(GAME.si+1);

function goToStep(i){
  if(!GAME.stage.steps[i]||WM.modal)return;
  if(i===GAME.si+1&&GAME.done){nextStep();return;}
  GAME.settingUp=true;
  try{
    setupBoard();
    LAB.reset();
    GAME.stage.init();
    GAME.si=i;
    GAME.reviewOnly=!!GAME.stage.steps[i].review;
    if(i&&!GAME.reviewOnly)prepareStep(GAME.stageIdx,i);
  }finally{GAME.settingUp=false;}
  startStep();
}

// Recreate only the virtual prerequisites. No answers, stars or real accounts carry over.
function prepareStep(stage,i){
  const state=LAB.state;
  const browse=host=>LAB.startBrowser('https://'+host);
  switch(stage){
    case 1:{
      const w=winByFile('prac');
      if(i===2)w.ta.select();
      if(i===4||i===5){
        // Give Chrome an actual edit to undo or redo on direct entry.
        w.ta.focus();
        w.ta.setSelectionRange(w.ta.value.length,w.ta.value.length);
        document.execCommand('insertText',false,'\n'+w.ta.value);
        if(i===5)document.execCommand('undo');
      }
      if(i===20){
        closeAllWins();
        N('prac').content='1. 사과 바나나 포도\n2. 숙제: 수학 익힘책 23쪽\n3. 준비물: 색연필';
      }
      if(i===3||i===7){
        const text=i===3?w.ta.value:'바나나';
        if(i===7)w.ta.value=w.ta.value.replace(text,'');
        w.ta.addEventListener('paste',e=>{
          e.preventDefault();
          e.stopImmediatePropagation();
          w.ta.setRangeText(text,w.ta.selectionStart,w.ta.selectionEnd,'end');
          setMod(w,true);
          emit('paste',{win:w,app:w.app,text,value:w.ta.value});
        },{once:true,capture:true});
      }
      break;
    }
    case 2:{
      if(i===17||i===18)openExplorer('docs');
      if(i<5||i>12)break;
      const dir=mk('docs',{name:'수행평가',folder:true});
      if(i===5)openExplorer('down');
      if(i>=7){
        const copy=mk(dir.id,{name:N('form').name,content:N('form').content});
        if(i===8)openExplorer(dir.id);
        if(i===9)openNode(copy.id);
        if(i>=10)mk(dir.id,{name:'수행평가_완성.hwp',content:copy.content});
      }
      break;
    }
    case 4:{
      const dir=mk('docs',{name:'최종과제',folder:true});
      if(i>=2)N('pres').parent=dir.id;
      if(i>=3)N('pres').content+='\n끝!';
      if(i>=4)N('p1').parent='pics';
      if(i>=5)N('sus').parent='trash';
      if(i<6)openExplorer(['','down',dir.id,'trash','down','down'][i]);
      if(i>=7)prepareMail(i-6,'pres');
      break;
    }
    case 5:if(i===2)openExplorer('docs');break;
    case 6:
      if(i===3)N('lab-report').content+='나는 컴퓨터를 배운다.';
      else{
        openNode('lab-report');
        if(i===2){
          const w=winByFile('lab-report');
          w.ta.value+='나는 컴퓨터를 배운다.';
          setMod(w,true);
        }
      }
      break;
    case 7:{
      const w=i===1?LAB.startBrowser('newtab'):browse('goedu.kr');
      if(i>=3)LAB.webTarget('[data-lab=tab-new]').click();
      if(i===4)LAB.navigate(w,'https://google.com');
      break;
    }
    case 8:browse(i===1?'www.google.com/search?q=산현중+도서관':'school.example.invalid/library');break;
    case 9:state.portalJoined=i===2;browse('goedu.kr');break;
    case 10:
      state.signedIn=i<3;
      browse('accounts.google.com');
      if(i===2)LAB.webTarget('[data-lab=account-open]').click();
      break;
    case 11:
      LAB.download('산현중_연습과제.txt','산현중 도서관 이용 안내');
      if(i===2)openExplorer('down');
      break;
    case 12:prepareMail(i);break;
    case 13:prepareMail(i,'lab-report');break;
    case 14:
      state.assignmentOpened=true;
      if(i>=2){
        const file=LAB.download('과제양식.txt','이름: ');
        if(i>=3)state.assignmentFile={id:file.id,name:file.name};
        state.assignmentUploaded=i===4;
      }
      browse('classroom.google.com');
      break;
    case 15:
      state.driveFiles=[{id:'lab-report',name:N('lab-report').name}];
      browse('drive.google.com');
      if(i===3)LAB.webTarget('[data-drive-share]').click();
      break;
    case 16:openWin('settings',{max:true});break;
  }
}

function prepareMail(i,file){
  const state=LAB.state;
  state.signedIn=true;
  const sent=i>=(file==='pres'?2:file?4:5);
  const filled=file?i>=2:i>=4;
  const mail={
    recipient:i>=2?'teacher@example.invalid':'',
    subject:filled||i>=3?'컴퓨터 수업 연습':'',
    body:filled?'선생님 안녕하세요. 컴퓨터 수업 연습입니다.':'',
    attachments:file&&(i>=3||sent)?[{id:file,name:N(file).name}]:[]
  };
  if(sent){
    state.lastSent={...mail,id:'mail-1'};
    state.sent=[state.lastSent];
  }else{
    state.mailComposing=true;
    state.mailDraft=mail;
  }
  LAB.startBrowser('https://mail.google.com');
}
