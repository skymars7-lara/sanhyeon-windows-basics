// Only read the coach's authored instructions. Do not read the simulated desktop or student input.
(()=>{
  const host=parent===window||document.referrer.startsWith(location.origin+'/')?parent:window;
  const synth=host.speechSynthesis;
  const toggle=$('#voice-toggle'), replay=$('#voice-repeat');
  let enabled=host.sanhyeonVoice!==false, active=null, waiting=false;
  function display(){
    toggle.textContent=enabled?'🔊 켜짐':'🔇 꺼짐';
    toggle.setAttribute('aria-pressed',enabled);
    toggle.title=enabled?'산현냥이 음성 끄기':'산현냥이 음성 켜기';
    replay.disabled=!enabled;
  }
  function stop(){
    waiting=false;
    if(active){active=null;synth.cancel();}
  }
  function read(){
    stop();
    if(!enabled||!synth||!GAME.step)return;
    const success=GAME.done;
    const bubble=success?$('#p-success'):$('#p-text');
    const copy=bubble.cloneNode(true);
    copy.querySelectorAll('.pbtns,button,.big').forEach(el=>el.remove());
    copy.querySelectorAll('br').forEach(el=>el.replaceWith(', '));
    copy.querySelectorAll('li,.intro').forEach(el=>el.append(' '));
    const text=((success?'성공했어요! ':'')+copy.textContent).trim()
      .replace(/([.!?])\s*,/g,'$1').replaceAll('한/영','한영').replaceAll('⊞','윈도우 키').replaceAll('→',', ')
      .replace(/Ctrl/gi,'컨트롤').replace(/Esc\b/g,'이스케이프').replaceAll('Fn','에프엔')
      .replaceAll('@goedu.kr',' 골뱅이 지 오 이 디 유 점 케이 알').replace(/\s+/g,' ');
    if(!text)return;
    if(!host.navigator.userActivation?.hasBeenActive&&!navigator.userActivation?.hasBeenActive){
      waiting=true;return;
    }
    const speech=new host.SpeechSynthesisUtterance(text);
    const voices=synth.getVoices().filter(v=>/^ko([-_]|$)/i.test(v.lang));
    const korean=voices.find(v=>v.localService)||voices[0];
    if(korean)speech.voice=korean;
    speech.lang='ko-KR';
    speech.pitch=success?1.22:1.14;
    speech.rate=success?1.04:.98;
    active=speech;
    speech.onend=()=>{if(active===speech)active=null;};
    speech.onerror=e=>{
      if(active!==speech)return;
      active=null;
      if(e.error==='not-allowed'){waiting=true;return;}
      if(!['canceled','interrupted'].includes(e.error)){
        toggle.textContent='음성 확인';
        toggle.title='한국어 음성을 재생할 수 없어요. 다시 듣기를 눌러 보세요.';
      }
    };
    speech.onstart=display;
    synth.speak(speech);
  }
  if(!synth||!host.SpeechSynthesisUtterance){toggle.hidden=replay.hidden=true;return;}
  synth.getVoices();
  display();
  toggle.onclick=()=>{host.sanhyeonVoice=enabled=!enabled;display();read();};
  replay.onclick=read;
  for(const name of ['click','keydown'])document.addEventListener(name,e=>{
    if(waiting&&e.target!==toggle&&e.target!==replay)read();
  },true);
  const observer=new MutationObserver(read);
  observer.observe($('#p-text'),{childList:true});
  observer.observe($('#p-success'),{childList:true});
  window.addEventListener('pagehide',()=>{observer.disconnect();stop();});
})();
