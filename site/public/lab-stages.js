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
const chromeTarget=()=>$('#tb-center [data-tb=chrome]');
const draftReady=()=>{const d=LAB.state.mailDraft;return d&&d.recipient.trim().toLowerCase()==='teacher@example.invalid'&&d.subject.trim()&&d.body.trim().length>=10;};

STAGES[3].steps[0].text='F·J 키의 작은 돌기에 검지를 놓아요.';
STAGES[3].steps[0].todo=['왼손 검지는 F(ㄹ), 오른손 검지는 J(ㅓ)','화면의 다음 글자를 정확하게 입력'];

STAGES.push(
  labStage('lab-power','노트북과 첫 만남',[
    labGuide('화면 속 전원 켜기','가상 노트북의 <b>전원 켜기</b> 버튼을 눌러 바탕 화면을 만나 보세요. 윈도우 비밀번호는 없어요.','power-on',{setup(){LAB.state.powered=false;openWin('power');},target:'[data-lab=power-on]'}),
    labGuide('시작 메뉴 열기','작업 표시줄의 <b>시작 버튼</b>을 클릭해 보세요. 여기에서 앱과 전원을 찾을 수 있어요.','start-open',{target:startTarget}),
    labGuide('노트북 종료 연습','<b>시작 메뉴</b>를 다시 열고 <b>전원 → 종료</b>를 눌러 보세요. 이 화면 속 노트북만 종료돼요.','shutdown',{target:()=>document.querySelector('[data-lab=shutdown]')||document.querySelector('[data-lab=power-menu]')||startTarget(),learn:'저장과 로그아웃을 확인한 다음 종료하는 순서를 기억해요.'})
  ]),
  labStage('lab-screen','윈도우 화면 지도',[
    {lv:'guide',title:'바탕 화면에서 선택하기',text:'바탕 화면의 <b>휴지통</b> 아이콘을 한 번 클릭하세요. 포인터를 움직여 대상 위에 놓고 눌러요.',target:'#dicons [data-id=trash]',on:(t,d)=>t==='select'&&d.ids.includes('trash'),learn:'한 번 클릭은 선택이에요. 아이콘 주변의 표시가 달라졌어요.'},
    {lv:'guide',title:'작업 표시줄에서 앱 열기',text:'아래 <b>작업 표시줄</b>에서 노란 폴더, <b>파일 탐색기</b>를 클릭하세요.',target:'#tb-center [data-tb=explorer]',on:(t,d)=>t==='open-win'&&d.app==='explorer',learn:'작업 표시줄의 아이콘으로 프로그램을 실행했어요.'},
    {lv:'guide',title:'숨긴 창 다시 꺼내기',text:'파일 탐색기 창의 <b>최소화</b>를 누르고, 작업 표시줄의 파일 탐색기를 다시 클릭하세요.',target:()=>exWin()?.min?$('#tb-center [data-tb=explorer]'):exWin()?.el.querySelector('[data-cap=min]'),on(t,d,f){if(t==='min'&&d.app==='explorer')f.hidden=true;return f.hidden&&t==='restore'&&d.app==='explorer';},learn:'최소화는 창 닫기가 아니에요. 작업 표시줄에서 다시 꺼냈어요.'},
    labGuide('시작 메뉴에서 메모장 검색','<b>시작</b>을 눌러 검색 칸에 <b>메모장</b>을 입력하고, 검색된 <b>메모장</b>을 클릭해 실행하세요.','app-launch',{on:labAction('app-launch',d=>d.app==='notepad'&&d.query.includes('메모장')),target:()=>document.querySelector('[data-lab=app-search]')||startTarget(),learn:'바탕 화면에 아이콘이 없어도 시작 메뉴에서 앱을 검색할 수 있어요.'})
  ]),
  labStage('lab-document','문서 작성과 저장',[
    {lv:'guide',title:'문서 열기',text:'문서 폴더의 <b>산현중_연습과제.txt</b>를 더블클릭해 메모장으로 여세요.',setup(){openExplorer('docs');},target:()=>guideTo('lab-report'),on:(t,d)=>t==='open'&&d.id==='lab-report',learn:'파일을 열면 그 파일을 다루는 프로그램이 실행돼요.'},
    {lv:'guide',title:'입력 커서를 놓고 쓰기',text:'메모장의 글자 칸을 클릭한 뒤 <b>나는 컴퓨터를 배운다.</b>를 입력하세요. 커서가 있는 곳에 글자가 들어가요.',target:()=>winByFile('lab-report')?.ta,on:(t,d)=>t==='edit'&&d.value.includes('나는 컴퓨터를 배운다.'),learn:'입력할 칸을 직접 선택하고 문장을 썼어요.'},
    {lv:'guide',title:'Ctrl+S로 저장',text:'메모장 안을 한 번 클릭한 뒤 <b>Ctrl+S</b>를 눌러 저장하세요.',target:()=>winByFile('lab-report')?.ta,on:(t,d)=>t==='save'&&d.id==='lab-report'&&d.content.includes('나는 컴퓨터를 배운다.'),learn:'창에 보이는 글과 파일에 저장한 내용은 다를 수 있어요. 저장을 확인해요.'},
    {lv:'guide',title:'닫았다 다시 열어 확인',text:'파일을 다시 열어 보세요. <b>산현중_연습과제.txt</b>를 더블클릭하면 저장한 문장이 남아 있어요.',setup(){const w=winByFile('lab-report');if(w)closeWin(w,true);const e=exWin();if(!e)openExplorer('docs');},target:()=>guideTo('lab-report'),on:(t,d)=>t==='open'&&d.id==='lab-report'&&N('lab-report').content.includes('나는 컴퓨터를 배운다.'),learn:'저장한 파일을 다시 열어 결과까지 확인했어요.'}
  ]),
  labStage('lab-chrome','Chrome으로 출발',[
    {lv:'guide',title:'Chrome 실행하기',text:'작업 표시줄의 <b>Google Chrome</b> 아이콘을 클릭하세요.',target:chromeTarget,on:(t,d)=>t==='open-win'&&d.app==='chrome',learn:'Chrome은 웹사이트를 사용하는 브라우저예요.'},
    labGuide('주소창에 사이트 주소 입력','Chrome 위쪽의 주소창에 <b>goedu.kr</b>을 입력하고 <b>Enter</b> 또는 <b>이동</b>을 누르세요.','navigate',{setup(){const w=LAB.browserWindow();if(w&&!w.max)toggleMax(w);},target:()=>LAB.webTarget('[data-lab=address]'),on:labAction('navigate',d=>LAB.browserHelpers.host(d.url)==='goedu.kr'),learn:'검색 결과를 고르는 대신 주소창에 주소를 직접 입력했어요.'}),
    labGuide('새 탭 열기','탭 줄의 <b>＋</b>를 눌러 새 탭을 하나 여세요.','tab-open',{target:()=>LAB.webTarget('[data-lab=tab-new]')}),
    labGuide('다른 페이지로 이동','새 탭 주소창에 <b>google.com</b>을 입력하고 이동하세요.','navigate',{target:()=>LAB.webTarget('[data-lab=address]'),on:labAction('navigate',d=>LAB.browserHelpers.host(d.url)==='google.com')}),
    labGuide('뒤로 가기','Chrome 주소창 왼쪽의 <b>뒤로</b> 버튼을 눌러 이전 페이지로 돌아오세요.','back',{target:()=>LAB.webTarget('[data-lab=back]')}),
    labGuide('탭 하나 닫기','현재 탭 옆의 <b>×</b>를 눌러 탭 하나를 닫으세요. 창 전체의 닫기와 구분해요.','tab-close',{target:()=>LAB.webTarget('[data-close-tab]'),on:labAction('tab-close',d=>d.count>=1)})
  ]),
  labStage('lab-search','검색과 정보 확인',[
    labGuide('검색어 직접 입력하기','Google 검색 칸에 <b>산현중 도서관 이용 시간</b>을 입력해 검색하세요.','search',{setup(){LAB.startBrowser('https://www.google.com');},target:()=>LAB.webTarget('[data-lab=search]'),on:labAction('search',d=>d.query.includes('산현중')&&d.query.includes('도서관'))}),
    labGuide('공식 안내 열기','검색 결과의 주소와 <b>광고</b> 표시를 살펴보세요. <b>가상 학교 공식 안내</b>의 도서관 이용 안내를 클릭하세요.','open-result',{target:()=>LAB.webTarget('[data-lab=official-result]'),on:labAction('open-result',()=>!!LAB.state.selectedOfficial),learn:'결과의 제목뿐 아니라 어디에서 제공한 정보인지 확인했어요.'}),
    labGuide('출처 주소 기록하기','학교 안내에서 <b>출처 주소 복사</b>를 눌러 자료의 출처를 기록하세요.','copy-source',{target:()=>LAB.webTarget('[data-lab=source-copy]'),learn:'다른 사람의 자료를 활용할 때는 이용 조건과 출처를 확인해요.'})
  ]),
  labStage('lab-account','계정·ID·PW 알아보기',[
    labGuide('가입 사이트 찾아가기','Chrome 주소창에 <b>goedu.kr</b>을 입력해 교육용 계정 사이트를 여세요.','navigate',{setup(){LAB.startBrowser('newtab');},target:()=>LAB.webTarget('[data-lab=address]'),on:labAction('navigate',d=>LAB.browserHelpers.host(d.url)==='goedu.kr')}),
    labGuide('연습 계정 만들기','<b>ID(아이디)</b>는 나를 구분하는 이름, <b>PW(패스워드)</b>는 비밀암호예요. <b>연습용 닉네임</b>을 쓰고 안내를 확인한 뒤 <b>Google Workspace 연습 가입</b>을 누르세요.','portal-join',{target:()=>LAB.webTarget('[data-lab=join-name]'),learn:'가입은 새 계정을 만드는 일이에요. 실제 학교 계정 가입은 선생님 안내에 따라 해요.'}),
    labGuide('로그인 화면으로 이동','가입 완료 안내의 <b>연습 계정으로 로그인하기</b>를 클릭하세요. 이미 있는 계정으로 들어가는 것이 로그인이에요.','navigate',{target:()=>LAB.webTarget('[data-url="https://accounts.google.com"]'),on:labAction('navigate',d=>LAB.browserHelpers.host(d.url)==='accounts.google.com'),learn:'회원가입과 로그인의 차이를 직접 해 보며 익혔어요. 실제 학교 Google 계정은 @goedu.kr 전체 주소를 확인해요.'})
  ]),
  labStage('lab-login','안전하게 로그인',[
    labGuide('연습 계정으로 로그인','화면에 표시된 가짜 계정 <b>practice@example.invalid</b>, 연습 비밀번호 <b>Hello123!</b>를 입력해 로그인하세요. 실제 비밀번호는 입력하지 마세요.','login',{setup(){LAB.startBrowser('https://accounts.google.com');},target:()=>LAB.webTarget('[data-lab=login-email]'),learn:'ID와 비밀번호를 각 칸에 입력했어요. 틀리면 한/영, 대문자, 공백을 살펴봐요.'}),
    labGuide('내 계정 확인하기','Chrome 오른쪽 위의 <b>계정</b> 버튼을 눌러 로그인한 전체 이메일 주소를 확인하세요.','account-open',{target:()=>LAB.webTarget('[data-lab=account-open]')}),
    labGuide('로그아웃하기','계정 메뉴의 <b>로그아웃</b>을 클릭하세요. 창을 최소화하는 것과 달라요.','logout',{target:()=>LAB.webTarget('.lab-profile [data-lab=logout]')||LAB.webTarget('[data-lab=account-open]')}),
    {lv:'guide',title:'브라우저 창 닫기',text:'로그아웃한 뒤 가상 Chrome 창 오른쪽 위의 <b>닫기</b>를 누르세요.',target:()=>LAB.browserWindow()?.el.querySelector('[data-cap=close]'),on:(t,d)=>t==='close'&&d.app==='chrome'&&!LAB.state.signedIn,learn:'공용 노트북에서는 계정에서 나온 다음 창과 파일을 정리해요.'}
  ]),
  labStage('lab-download','다운로드와 업로드',[
    labGuide('인터넷에서 파일 받기','가상 학교 안내의 <b>산현중_연습과제.txt 다운로드</b>를 누르세요. 파일은 가상 다운로드 폴더에 들어가요.','download',{setup(){LAB.startBrowser('https://school.example.invalid/library');},target:()=>LAB.webTarget('[data-lab=download]')}),
    {lv:'guide',title:'다운로드 폴더 찾아가기',text:'작업 표시줄에서 <b>파일 탐색기</b>를 열고 왼쪽의 <b>다운로드</b>를 클릭하세요.',target:()=>exWin()?.el.querySelector('[data-nv=down]')||$('#tb-center [data-tb=explorer]'),check:()=>!!exWin('down'),learn:'받은 파일을 찾을 때 다운로드 폴더를 먼저 확인해요.'},
    {lv:'guide',title:'받은 파일 열기',text:'다운로드 폴더의 <b>산현중_연습과제.txt</b>를 더블클릭해 여세요.',target:()=>guideTo(LAB.state.lastDownloadId),on:(t,d)=>t==='open'&&d.id===LAB.state.lastDownloadId,learn:'다운로드한 파일을 직접 찾아 열었어요. 업로드 연습은 첨부와 과제 단원에서 이어져요.'}
  ]),
  labStage('lab-mail','Gmail로 첫 편지',[
    labGuide('새 메일 쓰기','가상 Gmail의 <b>편지쓰기</b>를 클릭하세요.','mail-compose',{setup(){LAB.startBrowser('https://mail.google.com');},target:()=>LAB.webTarget('[data-action=mail-compose]')}),
    {lv:'guide',title:'받는 사람 입력',text:'<b>받는 사람</b> 칸에 연습 주소 <b>teacher@example.invalid</b>를 입력하세요.',target:()=>LAB.webTarget('[data-mail-recipient]'),check:()=>LAB.state.mailDraft?.recipient.trim().toLowerCase()==='teacher@example.invalid',learn:'이메일 주소는 받는 사람 칸에 정확하게 입력해요.'},
    {lv:'guide',title:'제목 쓰기',text:'<b>제목</b> 칸에 <b>컴퓨터 수업 연습</b>이라고 입력하세요.',target:()=>LAB.webTarget('[data-mail-subject]'),check:()=>LAB.state.mailDraft?.subject.includes('연습'),learn:'제목에는 무엇을 보내는지 드러내요.'},
    {lv:'guide',title:'인사와 용건 쓰기',text:'본문에 <b>선생님 안녕하세요. 컴퓨터 수업 연습입니다.</b>처럼 인사와 용건을 10글자 이상 써 보세요.',target:()=>LAB.webTarget('[data-mail-body]'),check:()=>LAB.state.mailDraft?.body.trim().length>=10,learn:'메일 본문에 필요한 내용을 직접 작성했어요.'},
    labGuide('메일 보내기','받는 사람·제목·본문을 확인하고 <b>보내기</b>를 누르세요. 실제 메일은 발송되지 않아요.','mail-send',{target:()=>LAB.webTarget('[data-mail-send]')}),
    labGuide('보낸편지함 확인','왼쪽의 <b>보낸편지함</b>을 눌러 방금 작성한 메일이 있는지 확인하세요.','mail-open-sent',{target:()=>LAB.webTarget('[data-mail-sent]'),learn:'작성만 한 것과 보낸 것은 달라요. 보낸 기록도 상대방의 읽음과는 구분해요.'})
  ],{init(){LAB.seed({signedIn:true});}}),
  labStage('lab-attachment','파일을 첨부해 보내기',[
    labGuide('첨부할 편지 만들기','<b>편지쓰기</b>를 눌러 새 메일을 여세요.','mail-compose',{setup(){LAB.startBrowser('https://mail.google.com');},target:()=>LAB.webTarget('[data-action=mail-compose]')}),
    {lv:'guide',title:'편지 내용 준비',text:'받는 사람 <b>teacher@example.invalid</b>, 제목 <b>첨부 연습</b>, 인사와 용건을 10글자 이상 입력하세요.',target:()=>LAB.webTarget('[data-mail-recipient]'),check:draftReady,learn:'첨부하기 전에도 수신자와 용건을 확인해요.'},
    labGuide('파일 선택 창에서 찾기','<b>파일 첨부</b>를 누르고 가상 파일 선택 창의 <b>문서</b>에서 <b>산현중_연습과제.txt</b>를 골라 <b>열기</b>를 누르세요.','mail-attach',{target:()=>LAB.webTarget('[data-mail-attach]'),on:labAction('mail-attach',d=>d.id==='lab-report'),learn:'파일 이름만 본문에 쓰는 것이 아니라 실제 파일을 첨부했어요.'}),
    labGuide('첨부 파일 확인 후 전송','첨부 영역의 파일 이름을 확인한 다음 <b>보내기</b>를 누르세요.','mail-send',{target:()=>LAB.webTarget('[data-mail-send]'),on:labAction('mail-send',d=>d.mail.attachments.some(f=>f.id==='lab-report'))}),
    labGuide('보낸 편지 다시 보기','<b>보낸편지함</b>을 열어 전송 결과를 확인하세요.','mail-open-sent',{target:()=>LAB.webTarget('[data-mail-sent]')})
  ],{init(){LAB.seed({signedIn:true});}}),
  labStage('lab-assignment','학교 과제 제출',[
    labGuide('과제 공지 열기','가상 클래스룸에서 <b>나의 학교생활 계획</b> 과제를 클릭해 내용을 확인하세요.','assignment-open',{setup(){LAB.startBrowser('https://classroom.google.com');},target:()=>LAB.webTarget('[data-action=assignment-open]')}),
    labGuide('과제 양식 내려받기','과제 안내의 <b>과제양식.txt 다운로드</b>를 눌러 양식을 받으세요.','assignment-download',{target:()=>LAB.webTarget('[data-action=assignment-sample]')}),
    labGuide('제출할 파일 고르기','<b>파일 추가</b>를 눌러 가상 파일 선택 창의 <b>다운로드</b>에서 <b>과제양식.txt</b>를 선택하고 <b>열기</b>를 누르세요.','assignment-attach',{target:()=>LAB.webTarget('[data-assignment-attach]'),on:labAction('assignment-attach',d=>d.name.includes('과제양식'))}),
    labGuide('파일 업로드하기','첨부한 파일 이름을 확인하고 <b>업로드</b>를 누르세요. 아직 최종 제출은 아니에요.','assignment-upload',{target:()=>LAB.webTarget('[data-assignment-upload]')}),
    labGuide('최종 제출하기','<b>제출</b>을 누르고 <b>제출 완료</b> 표시를 확인하세요.','assignment-submit',{target:()=>LAB.webTarget('[data-assignment-submit]'),learn:'파일 선택, 업로드, 최종 제출을 직접 구분해 완료했어요.'})
  ],{init(){LAB.seed({signedIn:true});}}),
  labStage('lab-drive','Drive와 안전한 공유',[
    labGuide('Drive에 파일 업로드','<b>파일 업로드</b>를 눌러 가상 문서 폴더의 <b>산현중_연습과제.txt</b>를 선택하고 여세요.','drive-upload',{setup(){LAB.startBrowser('https://drive.google.com');},target:()=>LAB.webTarget('[data-drive-upload]'),on:labAction('drive-upload',d=>d.id==='lab-report')}),
    labGuide('업로드한 파일 열기','내 드라이브의 <b>산현중_연습과제.txt</b> 파일 이름을 클릭해 내용을 확인하세요.','drive-open-file',{target:()=>LAB.webTarget('[data-drive-file]')}),
    labGuide('공유 설정 열기','파일 옆의 <b>공유</b>를 클릭하세요.','drive-share-open',{target:()=>LAB.webTarget('[data-drive-share]')}),
    labGuide('필요한 사람에게 보기 권한','사용자에 <b>teacher@example.invalid</b>를 입력하고, 권한은 <b>뷰어</b>, 일반 액세스는 <b>제한됨</b>으로 두고 저장하세요.','share',{target:()=>LAB.webTarget('[data-share-email]'),on(t,d){if(t!=='lab'||d.action!=='share')return false;if(d.role==='viewer'&&d.audience==='specific')return true;panelTip('이번 미션은 선생님에게 <b>보기 권한</b>만 주는 일이에요. 공유 설정을 다시 열어 확인해 보세요.');return false;},learn:'누가 볼 수 있는지와 무엇을 할 수 있는지를 직접 설정했어요.'})
  ],{init(){LAB.seed({signedIn:true});}}),
  labStage('lab-settings','막혔을 때 해결하기',[
    labGuide('설정 앱 검색해 열기','시작 메뉴에서 <b>설정</b>을 검색한 뒤 설정 앱을 실행하세요.','app-launch',{target:()=>document.querySelector('[data-lab=app-search]')||startTarget(),on:labAction('app-launch',d=>d.app==='settings')}),
    {lv:'guide',title:'소리 안 들림 해결',text:'가상 설정의 <b>소리</b>에서 출력 장치를 <b>스피커</b>로 두고, <b>음소거</b>를 끈 다음 볼륨을 <b>30 이상</b>으로 올리세요.',target:'[data-lab=volume]',check:()=>LAB.state.output==='스피커'&&!LAB.state.muted&&LAB.state.volume>=30,learn:'출력 장치·음소거·볼륨을 순서대로 확인했어요.'},
    labGuide('네트워크 연결하기','설정의 <b>네트워크</b>를 열어 <b>Wi-Fi 사용</b>을 켜고 <b>산현중_실습WiFi</b>에 연결하세요.','network-connect',{target:()=>document.querySelector('[data-lab=network-connect]')||document.querySelector('[data-setting-tab=network]')}),
    {lv:'guide',title:'작은 글자 크게 보기',text:'설정의 <b>화면</b>을 열어 글자 크기를 <b>120% 이상</b>으로 조절하세요.',target:()=>document.querySelector('[data-lab=text-size]')||document.querySelector('[data-setting-tab=display]'),check:()=>LAB.state.zoom>=120,learn:'읽기 어려운 글자 크기를 직접 바꿨어요. 실제 노트북 설정은 선생님 안내에 따라 조절해요.'}
  ])
);

STAGES[4].name='최종 정복 미션';
const finalFiles=STAGES[4].steps[0];
const finalTitles=['내 과제 폴더 만들기','발표자료 옮기기','문서 수정하고 저장하기','휴지통에서 복원하기','불필요한 파일 삭제하기','열린 창 마무리하기'];
STAGES[4].steps=finalFiles.checklist.map((task,index)=>({lv:'real',title:finalTitles[index],text:task.t,check:task.test,allowHint:true,hint:finalFiles.hint,learn:'직접 조작해 완료했어요. 다음 작업도 이어서 해 봐요.'}));
STAGES[4].steps.push(
  labGuide('정리한 과제를 메일로 보내기','가상 Gmail의 <b>편지쓰기</b>를 누르세요. 앞 미션에서 정리한 발표자료를 보낼 거예요.','mail-compose',{setup(){LAB.state.signedIn=true;LAB.startBrowser('https://mail.google.com');},target:()=>LAB.webTarget('[data-action=mail-compose]')}),
  labGuide('최종과제 폴더에서 파일 첨부','수신자 <b>teacher@example.invalid</b>, 제목과 용건을 쓰고 <b>파일 첨부</b>를 누르세요. 문서의 <b>최종과제</b> 폴더에서 <b>발표자료.hwp</b>를 골라 첨부한 뒤 보내세요.','mail-send',{target:()=>LAB.webTarget('[data-mail-attach]'),on:labAction('mail-send',d=>d.mail.attachments.some(f=>f.id==='pres')),learn:'폴더 정리부터 문서 저장, 파일 첨부와 전송까지 연결했어요.'}),
  labGuide('보낸편지함 확인','<b>보낸편지함</b>을 눌러 전송한 메일을 확인하세요.','mail-open-sent',{target:()=>LAB.webTarget('[data-mail-sent]')}),
  labGuide('내 계정에서 나오기','Chrome의 <b>계정</b> 메뉴를 열고 <b>로그아웃</b>을 누르세요.','logout',{target:()=>LAB.webTarget('.lab-profile [data-lab=logout]')||LAB.webTarget('[data-lab=account-open]'),learn:'공용 노트북에서의 작업 마무리까지 직접 해냈어요!'})
);

