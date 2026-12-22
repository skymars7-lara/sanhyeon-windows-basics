'use strict';

LAB.seed=function(extra={}){
  LAB.reset(extra);
  resetFS({desktop:[{id:'lab-memo',name:'연습메모.txt',content:'마우스로 열어 보세요.'}],docs:[{id:'lab-report',name:'산현중_연습과제.txt',content:'산현중 컴퓨터 수업\n\n내가 배운 기능:\n'}],down:[],pics:[]});
  refreshViews();
};
LAB.browserWindow=()=>WM.wins.filter(w=>w.app==='chrome'&&!w.closed).at(-1);
LAB.webTarget=selector=>LAB.browserWindow()?.el.querySelector(selector)||null;
LAB.startBrowser=function(url){const w=LAB.openChrome(url);if(!w.max)toggleMax(w);return w;};
const labAction=(action,test=()=>true)=>(type,data)=>type==='lab'&&data.action===action&&test(data);
const labGuide=(title,text,action,options={})=>Object.assign({lv:'guide',title,text,on:labAction(action),learn:'직접 조작해서 해냈어요. 다음 미션도 도전해 봐요.'},options);
const labStage=(id,name,steps,extra={})=>Object.assign({id,name,color:'var(--mint)',icon:'',time:'내 속도로 연습',desc:'가상 윈도우 직접 실습',real:['이 화면에서 연습한 뒤 실제 노트북에서도 선생님 안내에 따라 해 보세요.'],init(){LAB.seed();},steps},extra);
const startTarget=()=>$('#tb-center [data-tb=start]');

STAGES.push(
  labStage('lab-screen','윈도우 화면 지도',[
    {lv:'guide',title:'바탕 화면에서 선택하기',text:'안녕, 나는 산현냥이야! 파란 공간이 <b>바탕 화면</b>이야. 왼쪽 위 <b>휴지통</b> 그림에 화살표를 올리고 마우스 <b>왼쪽 버튼을 한 번</b> 눌러 봐.',target:'#dicons [data-id=trash]',on:(t,d)=>t==='select'&&d.ids.includes('trash'),learn:'한 번 클릭은 선택이에요. 아이콘 주변의 표시가 달라졌어요.'},
    {lv:'guide',title:'작업 표시줄에서 앱 열기',text:'맨 아래 긴 줄이 <b>작업 표시줄</b>이야. 파일을 찾으려면 노란 폴더 모양의 <b>파일 탐색기</b>를 한 번 눌러 봐.',target:'#tb-center [data-tb=explorer]',on:(t,d)=>t==='open-win'&&d.app==='explorer',learn:'작업 표시줄의 아이콘으로 프로그램을 실행했어요.'},
    {lv:'guide',title:'숨긴 창 다시 꺼내기',text:'파일 탐색기 창의 <b>최소화</b>를 누르고, 작업 표시줄의 파일 탐색기를 다시 클릭하세요.',target:()=>exWin()?.min?$('#tb-center [data-tb=explorer]'):exWin()?.el.querySelector('[data-cap=min]'),on(t,d,f){if(t==='min'&&d.app==='explorer')f.hidden=true;return f.hidden&&t==='restore'&&d.app==='explorer';},learn:'최소화는 창 닫기가 아니에요. 작업 표시줄에서 다시 꺼냈어요.'},
    labGuide('시작 메뉴에서 메모장 검색','<b>시작</b>을 눌러 검색 칸에 <b>메모장</b>을 입력하고, 검색된 <b>메모장</b>을 클릭해 실행하세요.','app-launch',{on:labAction('app-launch',d=>d.app==='notepad'&&d.query.includes('메모장')),target:()=>document.querySelector('[data-lab=app-search]')||startTarget(),learn:'바탕 화면에 아이콘이 없어도 시작 메뉴에서 앱을 검색할 수 있어요.'}),
    labGuide('새로고침으로 공지 확인','<b>새로고침</b>은 지금 페이지를 다시 불러오는 기능이에요. 수업 장소가 바뀌었대요. 가상 Chrome의 주소창 왼쪽 <b>↻</b>를 눌러 보세요.','notice-refresh',{
      refresh:true,setup:noticePage,target:()=>LAB.webTarget('[data-lab=reload]'),
      learn:'교실에서 컴퓨터실로 바뀌었어요! F5나 Ctrl+R도 새로고침이에요. 입력하던 글은 먼저 저장하세요. 바탕 화면에서 F5는 아이콘 목록을 다시 보여 줘요.'}),
    labGuide('학교 계정이란?','<b>계정</b>은 서비스가 나를 구분하고 내 자료와 설정을 연결하는 사용자 정보예요. 오른쪽 위 <b>산현냥이 · 내 계정</b>을 눌러 보세요.','profile-open',{
      setup:schoolPage,target:()=>LAB.webTarget('[data-lab=student-profile]'),
      learn:'우리 학교에서는 @goedu.kr로 끝나는 Google 학교 계정을 써요. 개인 Gmail로 들어가면 학교 과제나 파일이 보이지 않을 수 있어요.'}),
    labGuide('아이디와 계정 구분하기','<b>아이디(ID)</b>는 어떤 계정인지 찾는 이름이에요. 산현냥이의 예시 주소를 <b>@goedu.kr</b>까지 입력하고 확인을 눌러요.','check-id',{
      target:()=>LAB.webTarget('[data-lab=student-id]'),
      learn:'cat01은 사용자 이름, goedu.kr은 학교 계정의 도메인이에요. 비밀번호는 본인 확인용 비밀이에요. 공용 노트북에서는 로그아웃해야 다음 사람이 내 자료를 볼 수 없어요.'})
  ]),
  labStage('lab-document','문서 작성과 저장',[
    {lv:'guide',title:'문서 열기',text:'문서 폴더의 <b>산현중_연습과제.txt</b>를 더블클릭해 메모장으로 여세요.',setup(){openExplorer('docs');},target:()=>guideTo('lab-report'),on:(t,d)=>t==='open'&&d.id==='lab-report',learn:'파일을 열면 그 파일을 다루는 프로그램이 실행돼요.'},
    {lv:'guide',title:'입력 커서를 놓고 쓰기',text:'메모장의 글자 칸을 클릭한 뒤 <b>나는 컴퓨터를 배운다.</b>를 입력하세요. 커서가 있는 곳에 글자가 들어가요.',target:()=>winByFile('lab-report')?.ta,on:(t,d)=>t==='edit'&&d.win?.file==='lab-report'&&d.value.includes('나는 컴퓨터를 배운다.'),learn:'입력할 칸을 직접 선택하고 문장을 썼어요.'},
    {lv:'guide',title:'Ctrl+S로 저장',text:'메모장 안을 한 번 클릭한 뒤 <b>Ctrl+S</b>를 눌러 저장하세요.',target:()=>winByFile('lab-report')?.ta,on:(t,d)=>t==='save'&&d.how==='key'&&d.id==='lab-report'&&d.content.includes('나는 컴퓨터를 배운다.'),learn:'창에 보이는 글과 파일에 저장한 내용은 다를 수 있어요. 저장을 확인해요.'},
    {lv:'guide',title:'닫았다 다시 열어 확인',text:'파일을 다시 열어 보세요. <b>산현중_연습과제.txt</b>를 더블클릭하면 저장한 문장이 남아 있어요.',setup(){const w=winByFile('lab-report');if(w)closeWin(w,true);const e=exWin();if(!e)openExplorer('docs');},target:()=>guideTo('lab-report'),on:(t,d)=>t==='open'&&d.id==='lab-report'&&N('lab-report').content.includes('나는 컴퓨터를 배운다.'),learn:'저장한 파일을 다시 열어 결과까지 확인했어요.'}
  ])
);

function noticePage(){
  closeAllWins();
  LAB.state.refreshed=false;
  LAB.startBrowser('https://class.example.invalid');
}
LAB.routes['class.example.invalid']=(w,page)=>{
  const updated=LAB.state.refreshed;
  page.innerHTML=`<section class="school-board"><strong>산현중학교 · 1학년 공지</strong>
    <h1>오늘의 컴퓨터 수업</h1><div role="status" class="${updated?'updated':''}">
    <b>${updated?'변경된 장소 · 컴퓨터실':'수업 장소 · 1학년 교실'}</b>
    <p>${updated?'오전 9시 10분 · 장소가 바뀌었어요.':'오전 9시 · 수업 전에 장소를 다시 확인하세요.'}</p></div></section>`;
};
const schoolID='cat01@goedu.kr';
function schoolPage(){
  closeAllWins();
  LAB.startBrowser('https://profile.example.invalid');
}
LAB.routes['profile.example.invalid']=(w,page)=>{
  page.innerHTML=`<section class="school-board"><button data-lab="student-profile">산현냥이 · 내 계정</button>
    <h1>Google 학교 계정 연습</h1>
    <div data-profile-card hidden>
      <b>산현냥이</b> · 학교 계정 <strong>${schoolID}</strong>
      <p>드라이브 · 발표자료.txt　|　클래스룸 · 1학년</p>
      <form autocomplete="off"><label>예시 아이디만 입력<input data-lab="student-id" autocomplete="off" spellcheck="false" maxlength="40" placeholder="실제 내 정보는 쓰지 않아요"></label>
      <button>확인</button></form><span role="status"></span>
    </div><p data-intro>우리 학교는 경기도교육청의 교육용 Google 계정(@goedu.kr)을 써요. 선생님이 허용한 클래스룸에서 과제를 받고 드라이브에 내 자료를 보관해요.</p></section>`;
  const card=page.querySelector('[data-profile-card]');
  const profile=page.querySelector('[data-lab=student-profile]');
  profile.onclick=()=>{
    card.hidden=false;
    page.querySelector('[data-intro]').hidden=true;
    emit('lab',{action:'profile-open'});
  };
  page.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const input=page.querySelector('[data-lab=student-id]');
    const correct=input.value.trim().toLowerCase()===schoolID;
    page.querySelector('[role=status]').textContent=correct?'학교 아이디를 확인했어요.':'산현냥이의 예시 주소를 @goedu.kr까지 넣으세요.';
    if(correct)emit('lab',{action:'check-id'});
    else input.select();
  };
};


function splitPractice(){
  closeAllWins();
  for(const [side,label,text] of [['right','메모',''],['left','자료','발표 장소는 컴퓨터실입니다.']]){
    const w=openWin('notepad',{text,geo:{x:side==='right' ? .51 : 0,y:side==='right' ? .28 : .04,w:.46,h:.54}});
    w.el.dataset.paper=side;
    if(side==='left')w.el.style.left='2%';
    w.paper=side;
    setTitle(w,label);
    w.ta.readOnly=side==='left';
    w.ta.setAttribute('aria-label',label);
    w.ta.placeholder='발표 장소 입력';
    const button=document.createElement('button');
    button.className='split-key';
    button.textContent=side==='left'?'⊞ + ←':'⊞ + →';
    button.title=side==='left'?'왼쪽 절반에 맞추기':'오른쪽 절반에 맞추기';
    button.onclick=()=>placePaper(w,side);
    $('.np-menu',w.body).replaceChildren(button);
  }
}
function placePaper(w,side){
  if(w.max)toggleMax(w);
  w.el.dataset.snapped=side;
  focusWin(w);
  emit('snap-window',{side});
}
function bothVisible(){
  return ['left','right'].every(side=>WM.wins.some(w=>w.paper===side&&!w.min&&!w.max&&w.el.dataset.snapped===side));
}
const splitSteps=[
  {title:'두 창 나란히 놓기',text:'<b>자료</b> 창의 제목 표시줄을 가상 화면 왼쪽 끝까지 끌어 놓고, <b>메모</b> 창은 오른쪽 끝으로 옮기세요. 화면 속 <b>Win+←</b>, <b>Win+→</b> 버튼도 쓸 수 있어요.',
   hint:'실제 Windows에서는 창을 선택하고 윈도우 키를 누른 채 왼쪽 또는 오른쪽 방향키를 눌러요. 여기서는 각 창의 ⊞ 버튼을 클릭해요.',
   setup:splitPractice,check:bothVisible,learn:'Win + ←는 왼쪽, Win + →는 오른쪽 절반에 창을 맞춰요.'},
  {splitMemo:true,title:'자료를 보면서 메모하기',text:'왼쪽 자료에서 발표 장소를 찾아 오른쪽 메모에 <b>장소만</b> 입력하세요.',
   hint:'두 창을 좌우에 맞춘 뒤 오른쪽 흰 칸에 컴퓨터실을 입력해요.',
   on:(t,d)=>t==='edit'&&d.win?.paper==='right'&&bothVisible()&&d.value.trim()==='컴퓨터실',learn:'창을 번갈아 열지 않고 자료를 보면서 메모했어요.'}
];
STAGES[1].steps.push(...splitSteps.map(s=>({...s,lv:'real',allowHint:true})));
