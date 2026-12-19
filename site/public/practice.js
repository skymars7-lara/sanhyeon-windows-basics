// Use the simulation's original action checks, with a fresh starting state and no target markers.
function practiceFrom(unit,index,goal){
  const source=STAGES[unit].steps[index];
  return {
    title:source.title,text:goal,hint:source.hint||source.text,learn:source.learn||'스스로 해냈어요!',
    lv:'real',review:true,allowHint:true,on:source.on,check:source.check,
    setup(){
      setupBoard();LAB.reset();STAGES[unit].init();
      if(index)prepareStep(unit,index);
      source.setup?.();
    }
  };
}
function extra(unit,items){
  for(const item of items){
    STAGES[unit].steps.push(Array.isArray(item)?practiceFrom(unit,...item):reviewStep(item,unit));
  }
}
const noteWeb=web('mail.google.com');

const openReport=()=>openNode('lab-report');
const saveReport=(title,how,word)=>task(title,'문서 맨 끝에 <b>'+word+'</b>를 덧붙이고 '+(how==='menu'?'파일 메뉴':'Ctrl+S')+'로 저장하세요.',
  how==='menu'?'글을 쓴 뒤 파일 → 저장':'글을 쓴 뒤 Ctrl+S',openReport,
  (t,d)=>t==='save'&&d.id==='lab-report'&&d.how===how&&d.content.trimEnd().endsWith(word),'입력한 내용과 저장 방법을 확인했어요.');
extra(5,[
  [0,'바탕 화면의 휴지통을 선택하세요.'],
  [1,'작업 표시줄에서 파일 탐색기를 실행하세요.'],
  [2,'열린 파일 탐색기를 최소화한 뒤 다시 꺼내 보세요.'],
  [3,'메모장을 검색해서 열어 보세요.']
]);
extra(0,[
  [2,'열린 폴더 창을 화면 가득 키우세요.'],
  [4,'작업 표시줄에 숨은 파일 탐색기를 다시 보이게 하세요.'],
  [6,'메모.txt를 오른쪽 버튼 메뉴로 여세요.'],
  [7,'낙서.txt를 끌어 휴지통에 넣으세요.']
]);
for(const [lang,letters,hint] of [['ko','ㄹㅓ','왼쪽 F, 오른쪽 J'],['ko','가','ㄱ은 R, ㅏ는 K예요.'],['en','hi','H와 I를 차례로 눌러요.'],['en','fj','검지를 작은 돌기가 있는 키에 올려요.']]){
  STAGES[3].steps.push({review:true,lv:'real',title:'짧게 입력하기 · '+letters,
    text:'실제 키보드로 <b>'+letters+'</b>를 입력하세요. 천천히 해도 돼요.',typing:{lang,title:'기본 입력',mode:'guide',lines:[letters]},
    allowHint:true,hint,learn0:'손가락 자리를 잘 찾았어요.',setup(){setupBoard();}});
}
extra(2,[
  [4,'문서 안에 <b>수행평가</b> 폴더를 만드세요.'],
  [7,'가정통신문.hwp를 다운로드에서 문서로 옮기세요.'],
  [13,'다운로드에서 게임설치.exe를 휴지통으로 보내세요.'],
  [14,'휴지통의 <b>일기.hwp</b>를 원래 위치인 문서 폴더로 복원하세요.']
]);
extra(6,[
  [0,'문서에서 산현중_연습과제.txt를 여세요.'],
  [1,'메모장에 <b>나는 컴퓨터를 배운다.</b>를 입력하세요.'],
  saveReport('메뉴로 저장하기','menu','과학'),saveReport('단축키로 저장하기','key','국어')
]);
extra(7,[
  [1,'주소창으로 goedu.kr에 접속하세요.'],[2,'현재 탭을 남겨 두고 새 탭을 추가하세요.'],
  [4,'현재 탭에서 직전에 본 페이지로 돌아가세요.'],[5,'두 탭 중 하나만 닫으세요.']
]);
extra(8,[
  [0,'학교 이름과 도서관을 포함해 <b>산현중 도서관 이용 시간</b>을 검색하세요.'],
  [1,'광고를 피해 학교의 공식 안내를 여세요.'],[2,'도서관 안내 페이지의 출처 주소를 복사하세요.'],
  task('검색부터 출처까지','<b>산현중 도서관</b>을 검색하고 학교 안내의 출처를 복사하세요.','검색 → 공식 안내 → 출처 주소 복사',web('google.com'),
    labAction('copy-source',()=>/산현중.*도서관/.test(LAB.state.searchText)),'검색 결과의 출처까지 기록했어요.')
]);
extra(9,[
  [0,'학교 계정 사이트 <b>goedu.kr</b>로 이동하세요.'],[1,'실명 대신 연습 닉네임으로 가상 계정을 만드세요.'],
  [2,'가입한 연습 계정으로 로그인할 화면을 여세요.'],
  task('가입과 로그인 연결','가상 가입을 마치고 연습 계정으로 로그인하세요. 실제 비밀번호는 쓰지 마세요.','닉네임 → 안내 확인 → 가입 → 연습 계정 로그인',web('goedu.kr'),labAction('login',()=>LAB.state.portalJoined),'가입 후 로그인까지 했어요.')
]);
extra(10,[
  [0,'화면에 나온 연습용 이메일과 연습 비밀번호로 로그인하세요.'],
  [1,'지금 로그인한 계정의 이메일을 확인할 메뉴를 여세요.'],
  [3,'로그아웃한 상태입니다. 크롬 창을 닫아 주세요.'],
  task('자리 비우기','가상 Gmail에서 로그아웃한 뒤 크롬 창까지 닫으세요.','계정 → 로그아웃 → 창 닫기',noteWeb,
    (t,d)=>t==='close'&&d.app==='chrome'&&!LAB.state.signedIn,'공용 노트북을 정리했어요.')
]);
extra(11,[
  [0,'도서관 안내 페이지에서 연습과제를 내려받으세요.'],[1,'내려받은 파일이 있는 다운로드 폴더를 여세요.'],
  task('내려받은 파일 정리','다운로드의 메모.txt를 문서 폴더로 옮기세요.','파일 선택 → Ctrl+X → 문서 → Ctrl+V',
    ()=>{LAB.download('메모.txt','정리 연습');openExplorer('down');},
    (t,d)=>['paste','move'].includes(t)&&N(LAB.state.lastDownloadId)?.parent==='docs','다음에 찾기 좋게 옮겼어요.'),
  task('과제 올리기','문서 폴더의 산현중_연습과제.txt를 드라이브에 업로드하세요.','파일 업로드 → 문서 → 파일 선택',web('drive.google.com'),labAction('drive-upload',d=>d.id==='lab-report'),'파일을 온라인 공간에 올렸어요.')
]);
extra(12,[
  [1,'받는 사람에 <b>teacher@example.invalid</b>를 입력하세요.'],
  [2,'제목에 <b>연습</b>이 들어가게 쓰세요.'],[4,'작성된 편지를 가상으로 보내세요.'],
  [5,'방금 전송한 편지를 확인할 보관함을 여세요.']
]);
extra(13,[
  [1,'받는 사람에 teacher@example.invalid를 입력하고, 제목을 쓴 뒤 본문을 10자 이상 쓰세요.'],
  [2,'문서 폴더의 산현중_연습과제.txt를 첨부하세요.'],[3,'첨부된 과제를 확인하고 가상 전송하세요.'],
  task('첫 편지부터 첨부까지','teacher@example.invalid로 제목과 10자 이상의 본문을 쓰고 문서의 연습과제를 첨부해 보내세요.','편지쓰기 → 수신자·제목·본문 → 파일 첨부 → 보내기',noteWeb,
    labAction('mail-send',d=>d.mail.body.trim().length>=10&&d.mail.attachments.some(f=>f.id==='lab-report')),'새 편지에 파일을 첨부했어요.')
]);
extra(14,[
  [1,'과제 공지의 양식을 내려받으세요.'],[2,'다운로드 폴더에서 과제양식.txt를 골라 첨부하세요.'],
  [3,'첨부한 양식을 업로드하세요.'],[4,'업로드를 마친 과제를 최종 제출하세요.']
]);
extra(15,[
  [0,'문서 폴더의 산현중_연습과제.txt를 드라이브에 올리세요.'],
  [1,'내 드라이브에서 과제를 열어 내용을 확인하세요.'],[2,'과제의 공유 창을 여세요.'],
  [3,'teacher@example.invalid에만 보기 권한을 주세요.']
]);
extra(16,[
  [0,'시작 메뉴에서 설정 앱을 찾아 실행하세요.'],[1,'스피커 음소거를 풀고 볼륨을 30 이상으로 설정하세요.'],
  [2,'산현중_실습WiFi에 연결하세요.'],[3,'가상 화면의 글자를 120% 이상으로 키우세요.']
]);
extra(4,[
  [0,'문서에 최종과제 폴더를 만드세요.'],[1,'다운로드의 발표자료.hwp를 문서의 최종과제 폴더로 옮기세요.'],
  [2,'최종과제 폴더의 발표자료.hwp에 <b>끝!</b>을 추가하고 저장하세요.'],
  task('발표자료 첨부하기','문서의 최종과제 폴더에 있는 발표자료.hwp를 teacher@example.invalid에 첨부해 보내세요. 제목과 10자 이상의 본문도 쓰세요.',
    '메일 작성 → 파일 첨부 → 문서 → 최종과제 → 발표자료.hwp → 열기 → 보내기',
    ()=>{STAGES[4].init();prepareStep(4,7);},
    labAction('mail-send',d=>d.mail.body.trim().length>=10&&d.mail.attachments.some(f=>f.id==='pres')),
    '최종과제 폴더에서 발표자료를 찾아 전송했어요.')
]);
function shuffle(items){
  const a=[...items];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
const bank=STAGES.slice(0,17).map(stage=>shuffle(stage.steps.filter(step=>step.review)));
const sample=bank.flatMap((questions,i)=>questions.splice(0,i===1?6:1));
// Keep all three keyboard tasks outside the random draw so each appears exactly once.
const shortcutGoals=[
  '실제 키보드로 바탕 화면을 보인 뒤 같은 단축키로 돌아오세요.',
  '다른 창을 하나 열어 두세요. 실제 키보드로 다른 창으로 전환한 뒤 같은 단축키로 돌아오세요.',
  '실제 키보드로 캡처 도구를 열어 초록색 두 줄만 캡처하세요. 이 화면을 클릭하고 Ctrl + V로 붙여넣으세요.'
];
const shortcutTests=shortcuts.map((source,i)=>({
  ...practiceFrom(1,STAGES[1].steps.indexOf(source),shortcutGoals[i]),
  os:true,keys:source.keys,hint:source.text
}));
STAGES[1].steps.push(...shortcutTests);
finalTest.steps=shuffle([...sample,...shuffle(bank.flat()).slice(0,6),...finalQuestions,...shortcutTests]);
