import React, {useEffect, useState} from 'react';
import {lessons} from './lessons.js';
import './academy.css';
import './home.css';

const asset=name=>`${import.meta.env.BASE_URL}assets/${name}.webp`;
const move=id=>{location.hash=id?`lesson/${id}/0`:'map';};

const testLesson={id:18,simulator:lessons.length,title:'종합 실습 테스트',group:'반복 연습',badge:'실습 45문제 해결사'};

function CourseMenu({activeId,restart}) {
  return <aside className="home-controls" aria-label="학습 메뉴">
    <div className="home-menu-heading"><button onClick={()=>move(null)}>산현중 1학년</button><h2>학습 메뉴</h2></div>
    <nav className="home-unit-list" aria-label="단원 선택">{lessons.map(l=><button key={l.id} className={activeId===l.id?'active':''} aria-current={activeId===l.id?'page':undefined} onClick={()=>move(l.id)} title={l.title}><span>{l.mission?'★':l.rescue?'✚':String(l.number).padStart(2,'0')}</span>{l.title}</button>)}</nav>
    <button className="primary home-start" onClick={()=>activeId===1?restart():move(1)}>처음부터 시작하기</button>
  </aside>;
}

function Lesson({lesson}) {
  const [finished,setFinished]=useState(false);
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    const receive=e=>{
      if(e.origin!==location.origin||e.source!==document.querySelector('.trainer-frame')?.contentWindow)return;
      if(e.data?.type==='trainer-exit')move(null);
      if(e.data?.type==='trainer-complete')setFinished(e.data);
    };
    window.addEventListener('message',receive);
    return()=>window.removeEventListener('message',receive);
  },[]);
  const nextLesson=lessons[lesson.number];
  if(finished)return <main className="finish-screen"><img src={asset('moa')} alt="태블릿을 들고 축하하는 하얀 페르시안 고양이 산현냥이"/><span className="eyebrow">★ {finished.score}개 획득</span><h1>{lesson.title} {lesson.mission||lesson.rescue?'완료!':lesson===testLesson?"45문제 성공!":finished.reviewOnly?"복습 성공!":"정복!"}</h1><p>🏅 <strong>{lesson.badge}</strong> 배지를 받았어요!</p><div className="button-row"><button className="primary" onClick={()=>move(null)}>첫 화면</button><button onClick={()=>{setAttempt(n=>n+1);setFinished(false);}}>{lesson===testLesson?"45문제 다시 풀기":"다시 연습"}</button>{lesson.mission&&<button className="primary" onClick={()=>move(testLesson.id)}>종합 테스트 45문제 ▶</button>}{nextLesson&&<button onClick={()=>move(nextLesson.id)}>{nextLesson.mission?'최종 정복 미션 ▶':nextLesson.rescue?'컴퓨터 응급실 ▶':'다음 단원'}</button>}</div></main>;
  return <div className="lesson-shell"><header className="lesson-header"><div><span className="eyebrow">{lesson.mission||lesson.rescue?'1~6단원':lesson===testLesson?'최종':String(lesson.number).padStart(2,'0')} · {lesson.group}</span><h1>{lesson.title}</h1></div><div className="test-links">{lesson.mission&&<button className="back-button" onClick={()=>move(testLesson.id)}>종합 테스트</button>}<button className="back-button" onClick={()=>move(null)}>첫 화면</button></div></header><main className="simulator-layout"><iframe key={`${lesson.id}-${attempt}`} className="trainer-frame" title={`${lesson.title} 가상 컴퓨터 실습`} src={`${import.meta.env.BASE_URL}trainer.html?v=12&stage=${lesson.simulator}`}/></main></div>;
}

function Home() {
  return <main className="home-screen"><h1 className="sr-only">산현중 1학년 윈도우 기본기능 정복하기</h1><section className="home-stage"><img className="home-art" src={asset('title')} alt="산현중 1학년 윈도우 기본기능 정복하기. 태블릿을 든 하얀 페르시안 고양이. 말풍선: 윈도우는 처음이지? 함께하자" fetchPriority="high"/></section></main>;
}

export function Academy() {
  const [run,setRun]=useState(0);
  const [hash,setHash]=useState(location.hash);
  useEffect(()=>{const changed=()=>setHash(location.hash);window.addEventListener('hashchange',changed);return()=>window.removeEventListener('hashchange',changed);},[]);
  const match=/^#lesson\/(\d+)(?:\/\d+)?$/.exec(hash);
  const lesson=match?[...lessons,testLesson].find(l=>l.id===Number(match[1])):null;
  useEffect(()=>{document.title=lesson?`${lesson.title} | 산현중 윈도우 정복하기`:'산현중 1학년 윈도우 기본기능 정복하기';},[lesson]);
  return <><a className="skip-link" href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus();}}>본문으로 이동</a><div className="app-shell"><CourseMenu restart={()=>setRun(n=>n+1)} activeId={lesson?.id}/><div id="main-content" className="app-stage" tabIndex={-1}>{lesson?<Lesson key={lesson.id+":"+run} lesson={lesson}/>:<Home/>}</div></div></>;
}
