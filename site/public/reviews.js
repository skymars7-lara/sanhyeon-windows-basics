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
STAGES.forEach((stage,i)=>{
  const problem=reviews[i];
  stage.steps.push({...problem,review:true,lang:i===3,lv:'real',allowHint:true,setup(){
    setupBoard();
    LAB.seed({signedIn:i!==9});
    problem.setup?.();
  }});
});
const stars=document.createElement('span');
stars.className='stars-earned';
$('#topbar').prepend(stars);
let score=0;
const begin=startStage;
startStage=function(i){
  GAME.reviewOnly=false;score=0;stars.textContent='★ 0';
  begin(i);
};
const complete=stepComplete;
stepComplete=function(){
  if(GAME.done)return;
  complete();
  if(GAME.step.review)$('#review').disabled=true;
  const reward=GAME.step.review?3:1;
  score+=reward;
  stars.textContent='★ '+score;
  $('#p-success .big').textContent=GAME.step.review?'복습 성공!  ★ +3':'미션 성공!  ★ +1';
  if(!GAME.step.review&&GAME.stage.steps[GAME.si+1]?.review)$('#b-next').textContent='복습 도전 ★ +3';
  $('#b-next').onclick=()=>{
    if(GAME.step.review&&parent!==window){
      parent.postMessage({type:'trainer-complete',score,reviewOnly:GAME.reviewOnly},location.origin);
    }else nextStep();
  };
};
$('#review').onclick=()=>{
  if(WM.modal)return;
  if(GAME.step.review){if(!GAME.done)startStep();return;}
  gmodal('<h3>복습에 도전할까요?</h3><p>지금 실습 화면을 정리하고 새 문제를 열어요. 직접 해결하면 별 3개를 받아요!</p><div class="row"><button class="pbtn" data-m="stay">계속 연습</button><button class="pbtn main" data-m="go">복습 시작</button></div>',{go(){
    GAME.reviewOnly=true;GAME.si=GAME.stage.steps.length-1;
    startStep();
  }});
};
const showStep=startStep;
startStep=function(){
  showStep();
  $('#review').textContent=GAME.step.review?'다시 도전':'복습 문제';
  $('#review').disabled=false;
  if(GAME.reviewOnly){
    $('#progress').replaceChildren();
    $('#progress-label').textContent='복습';
    $('#p-count').textContent='별 3개 도전';
  }
};
