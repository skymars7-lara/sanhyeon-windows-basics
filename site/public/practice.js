// Use the simulation's original action checks, with a fresh starting state and no target markers.
function practiceFrom(unit,index,goal){
  const source=STAGES[unit].steps[index];
  return {
    refresh:source.refresh,title:source.title,text:goal,hint:source.hint||source.text,learn:source.learn||'스스로 해냈어요!',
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
for(const [lang,letters,hint] of [['ko','나','ㄴ은 S, ㅏ는 K예요.'],['ko','가가','R과 K를 두 번 반복해요.'],['en','book','o를 두 번 입력해요.'],['en','desk','영문 소문자로 네 글자를 입력해요.']]){
  STAGES[3].steps.push({review:true,lv:'real',title:'짧게 입력하기 · '+letters,
    text:'실제 키보드로 <b>'+letters+'</b>를 입력하세요. 천천히 해도 돼요.',typing:{lang,title:'기본 입력',mode:'blind',lines:[letters]},
    allowHint:true,hint,learn0:'손가락 자리를 잘 찾았어요.',setup(){setupBoard();}});
}
extra(2,[
  task('발표 자료 분류','문서 안에 <b>과학발표</b>라는 새 폴더를 만드세요.','문서 → 새로 만들기 → 폴더',()=>openExplorer('docs'),()=>kids('docs').some(n=>n.type==='folder'&&n.name==='과학발표'),'다른 과목도 이렇게 정리할 수 있어요.'),
  [7,'가정통신문.hwp를 다운로드에서 문서로 옮기세요.'],
  [13,'다운로드에서 게임설치.exe를 휴지통으로 보내세요.'],
  [14,'휴지통의 <b>일기.hwp</b>를 원래 위치인 문서 폴더로 복원하세요.']
]);
extra(6,[
  [0,'문서에서 산현중_연습과제.txt를 여세요.'],
  saveReport('일정 추가','key','도서관 모임'),
  saveReport('메뉴로 저장하기','menu','과학'),saveReport('단축키로 저장하기','key','국어')
]);
function shuffle(items){
  const a=[...items];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
const essentials=[
  practiceFrom(5,4,'가상 Chrome에서 공지를 새로고침해 변경된 수업 장소를 확인하세요.'),
  reviewStep(task('학교 아이디 찾기','산현냥이의 학교 계정을 열고 예시 아이디 전체를 입력해 확인하세요.','내 계정 → @goedu.kr까지 포함해 입력 → 확인',schoolPage,labAction('check-id'),'이메일 주소 전체가 이 학교 계정의 아이디예요.')),
  reviewStep(task('두 창으로 정리하기','자료 창은 왼쪽, 메모 창은 오른쪽 절반에 맞추세요. 자료를 보고 메모에 발표 장소만 입력하세요.',splitSteps[0].hint,splitPractice,splitSteps[1].on,splitSteps[1].learn))
];
const bank=STAGES.slice(0,-1).map(stage=>shuffle(stage.steps.filter(step=>step.review)));
STAGES[5].steps.push(essentials[0],essentials[1]);
STAGES[1].steps.push(essentials[2]);
// Always assess recovery from the recycle bin.
const recovery=bank[2].findIndex(q=>q.title==='휴지통에서 복원');
bank[2].unshift(...bank[2].splice(recovery,1));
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
const required=[...sample,...essentials,...finalQuestions,...shortcutTests];
finalTest.steps=shuffle([...required,...shuffle(bank.flat()).slice(0,32-required.length)]);
finalTest.steps.push(powerTest);
