// Only the simulated notice is reused. The pasted image is checked locally and discarded.
function classNotice(){
  const c=document.createElement('canvas');
  c.width=1000;c.height=620;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#e5eeff';ctx.fillRect(0,0,1000,620);
  ctx.fillStyle='#fff';ctx.fillRect(50,46,900,528);
  ctx.fillStyle='#233b73';ctx.fillRect(50,46,900,104);
  ctx.fillStyle='white';ctx.font='bold 42px "Malgun Gothic"';
  ctx.fillText('산현중 1학년   |   학급 알림장',95,115);
  ctx.fillStyle='#153659';ctx.font='bold 54px "Malgun Gothic"';
  ctx.fillText('과학 체험의 날',108,250);
  ctx.fillStyle='#d6f8eb';ctx.fillRect(95,292,810,185);
  ctx.font='bold 40px "Malgun Gothic"';ctx.fillStyle='#144d49';
  ctx.fillText('장소     2층 과학실',126,362);
  ctx.fillText('준비물  필기구와 실내화',126,432);
  ctx.font='30px "Malgun Gothic"';ctx.fillStyle='#596b84';
  ctx.fillText('담당 학생   연습학생  (가상 이름)',108,539);
  return c;
}
// Compare the two bands of text and their green background at a fixed size.
async function matchesNotice(file){
  let image;
  try{
    image=await createImageBitmap(file);
    const ratio=image.width/image.height;
    if(ratio<2||ratio>6)return false;
    const c=document.createElement('canvas');c.width=120;c.height=40;
    const ctx=c.getContext('2d');
    ctx.drawImage(image,0,0,120,40);
    return noticeBands(ctx.getImageData(0,0,120,40).data);
  }catch{return false;}
  finally{image?.close();}
}
function noticeBands(pixels){
  let bands=0,greenRows=0,ink=false;
  for(let y=0;y<40;y++){
    let green=0,dark=0;
    for(let x=0;x<120;x++){
      const i=(y*120+x)*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2];
      if(Math.abs(r-214)<20&&Math.abs(g-248)<18&&Math.abs(b-235)<20)green++;
      if(r<160&&g<186&&b<185)dark++;
    }
    if(green>58)greenRows++;
    if(dark>=4&&green<35)return false;
    if(dark>=4&&!ink)bands++;
    ink=dark>=4;
  }
  return greenRows>=26&&bands===2;
}
function snipImage(){
  if(!LAB.state.snip){
    const c=document.createElement('canvas');c.width=810;c.height=185;
    c.getContext('2d').drawImage(classNotice(),-95,-292);
    LAB.state.snip=c.toDataURL();
  }
  return LAB.state.snip;
}
function storeSnip(){
  if(!N('snips'))mk('pics',{folder:true,id:'snips',name:'스크린샷'});
  if(!N('notice-png'))mk('snips',{id:'notice-png',name:'과학체험.png'});
  N('notice-png').image=snipImage();
  refreshViews();
}
APP.snip={
  name:'캡처 도구',icon:'photo',title:w=>w.heading,
  mount(w){
    w.body.classList.add('snip-view');
    if(w.view==='notice'){
      const c=classNotice();c.className='notice-image';w.body.append(c);return;
    }
    const paste=w.view==='slide';
    w.body.innerHTML='<div class="snip-tools"><button>'+(paste?'붙여넣기　Ctrl + V':'저장　Ctrl + S')+'</button></div><section class="snip-paper"></section>';
    const sheet=$('section',w.body),button=$('button',w.body);
    const image=new Image();image.alt='캡처한 과학 체험 안내';image.src=snipImage();
    if(paste){
      sheet.innerHTML='<strong>과학 체험 안내</strong><button>여기에 캡처한 그림 넣기</button>';
      $('button',sheet).onclick=()=>{sheet.classList.add('ready');};
    }else sheet.append(image);
    w.run=()=>{
      if(w.closed||w.min||GAME.done||WM.active!==w)return;
      if(paste){
        $('button',sheet)?.remove();sheet.append(image);
      }else{
        storeSnip();button.textContent='저장됨 ✓';
      }
      emit(paste?'snip-paste':'snip-save');
    };
    button.onclick=w.run;
  }
};
document.addEventListener('keydown',e=>{
  const w=WM.active;
  if(w?.app!=='snip'||!w.run||!e.ctrlKey||WM.modal||devices.open)return;
  if(e.code===(w.view==='slide'?'KeyV':'KeyS')){
    e.preventDefault();e.stopImmediatePropagation();w.run();
  }
},true);
const snipStep=shortcuts[2];
snipStep.setup=()=>{closeAllWins();openWin('snip',{view:'notice',heading:'학급 알림장',max:true});};
snipStep.learn='선택한 부분이 <b>클립보드</b>에 복사됐어요. 다음 내용을 복사하면 바뀔 수 있는 임시 보관 장소예요.';
const shortcutSteps=STAGES[1].steps;
shortcutSteps.splice(shortcutSteps.indexOf(snipStep)+1,0,
  {lv:'guide',title:'발표 자료에 붙여넣기',text:'그림을 넣을 곳을 클릭하고 <b>Ctrl + V</b>를 누르세요. 위쪽 <b>붙여넣기</b> 버튼도 쓸 수 있어요.',keys:[K.ctrl,key('V','L2')],
    setup(){closeAllWins();openWin('snip',{view:'slide',heading:'발표 자료 · 연습 슬라이드',max:true});},
    on:t=>t==='snip-paste',learn:'캡처한 그림이 들어갔어요. 그림을 지원하는 문서나 메일 본문에도 붙여넣을 수 있어요.'},
  {lv:'guide',title:'캡처를 파일로 저장하기',text:'나중에 다시 쓰려면 파일로 남겨요. 캡처 도구의 <b>저장</b>을 누르거나 <b>Ctrl + S</b>를 눌러요.',
    setup(){closeAllWins();openWin('snip',{view:'save',heading:'캡처 도구 · 과학체험.png',max:true});},
    on:t=>t==='snip-save',learn:'가상 노트북의 <b>사진 → 스크린샷</b>에 저장했어요. 실제 윈도우 11은 캡처 도구 설정에 따라 자동 저장 여부와 폴더가 달라져요.'},
  {lv:'guide',title:'저장한 그림 찾기',text:'파일 탐색기 왼쪽의 <b>사진</b>을 눌러요. <b>스크린샷</b> 폴더와 <b>과학체험.png</b>를 차례로 더블클릭하세요.',
    setup(){closeAllWins();storeSnip();openExplorer('docs',{max:true});},target:()=>guideTo('notice-png'),
    on:(t,d)=>t==='open'&&d.id==='notice-png',learn:'파일로 저장해 두면 다른 내용을 복사한 뒤에도 다시 열거나 과제에 첨부할 수 있어요.'}
);
