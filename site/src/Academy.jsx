import React, {useEffect, useState} from 'react';
import {lessons} from './lessons.js';
import {Practice} from './Practice.jsx';
import './academy.css';
import './home.css';

const asset=name=>`${import.meta.env.BASE_URL}assets/${name.replace(/\.png$/,'.webp')}`;
const move=(id,step=0)=>{location.hash=id?`lesson/${id}/${step}`:'map';};
const toMap=()=>move(null);

function Lesson({lesson,index}) {
  const [done,setDone]=useState(false);
  const [hint,setHint]=useState(false);
  const [finished,setFinished]=useState(false);
  const step=lesson.steps?.[index];
  useEffect(()=>{setDone(false);setHint(false);setFinished(false);window.scrollTo(0,0);},[lesson.id,index]);
  useEffect(()=>{const receive=e=>{if(e.origin!==location.origin||e.source!==document.querySelector('.trainer-frame')?.contentWindow)return;if(e.data?.type==='trainer-exit')toMap();if(e.data?.type==='trainer-complete')setFinished(true);};window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive);},[]);
  if(finished)return <main className="finish-screen"><img src={asset('moa.png')} alt="태블릿을 들고 축하하는 하얀 페르시안 고양이 모아"/><span className="eyebrow">미션 완료</span><h1>{lesson.title} 정복!</h1><p>오늘 얻은 기술은 <strong>{lesson.badge}</strong>.</p><p>다른 단원도 원하는 순서대로 도전해 봐.</p><div className="button-row"><button className="primary" onClick={toMap}>학습 지도로</button><button onClick={()=>{setFinished(false);setDone(false);move(lesson.id);}}>다시 연습</button>{lesson.id<18&&<button onClick={()=>move(lesson.id+1)}>다음 단원</button>}</div></main>;
  const simulator=lesson.simulator!==undefined;
  return <div className="lesson-shell"><header className="lesson-header"><button className="back-button" onClick={toMap}>학습 지도</button><div><span className="eyebrow">{String(lesson.id).padStart(2,'0')} · {lesson.group}</span><h1>{lesson.title}</h1></div><label className="jump-select"><span className="sr-only">다른 단원 선택</span><select value={lesson.id} onChange={e=>move(Number(e.target.value))}>{lessons.map(l=><option key={l.id} value={l.id}>{String(l.id).padStart(2,'0')} {l.title}</option>)}</select></label></header>{simulator?<main className="simulator-layout"><p className="sim-note">가상 컴퓨터에서 직접 조작해 봐. 필요하면 힌트를 자유롭게 사용해.</p><iframe key={lesson.id} className="trainer-frame" title={`${lesson.title} 가상 컴퓨터 실습`} src={`${import.meta.env.BASE_URL}trainer.html?stage=${lesson.simulator}${lesson.mode?'&mode='+lesson.mode:''}`}/></main>:<div className="lesson-layout"><main className="lesson-main"><div className="step-tabs" aria-label="이 단원의 미션">{lesson.steps.map((s,i)=><button key={s.title} className={i===index?'active':''} onClick={()=>move(lesson.id,i)}>{i+1}. {s.title}</button>)}</div><article className="mission-card"><span className="eyebrow">MISSION {index+1} / {lesson.steps.length}</span><h2>{step.title}</h2><p className="mission-body">{step.body}</p><Practice key={`${lesson.id}-${index}`} step={step} onSuccess={()=>setDone(true)}/><div className="mission-footer"><button className="hint-button" onClick={()=>setHint(!hint)}>모아의 힌트 {hint?'접기':'보기'}</button><button className="primary" disabled={!done} onClick={()=>index+1<lesson.steps.length?move(lesson.id,index+1):setFinished(true)}>{index+1<lesson.steps.length?'다음 미션':'단원 완료'}</button></div>{hint&&<p className="hint-box" role="status">{step.tip}</p>}</article><details className="real-links"><summary>실제 Google 서비스 열기</summary><p>모형에서 연습한 뒤 실제 서비스에서는 내 학교 계정과 선생님 안내를 사용해.</p><a href="https://www.goedu.kr/" target="_blank" rel="noopener noreferrer">goedu.kr</a><a href="https://mail.google.com/" target="_blank" rel="noopener noreferrer">Gmail</a><a href="https://drive.google.com/" target="_blank" rel="noopener noreferrer">Google Drive</a><a href="https://classroom.google.com/" target="_blank" rel="noopener noreferrer">Google Classroom</a></details></main><aside className="guide"><img src={asset('moa.png')} alt="태블릿을 든 하얀 페르시안 고양이 모아"/><div><strong>천천히 해도 괜찮아.</strong><p>힌트를 보고 다시 도전해 봐. 모든 단원은 열려 있어!</p></div></aside></div>}</div>;
}

function Home() {
  return <main className="home-screen"><section className="home-stage"><h1 className="sr-only">산현중 1학년 윈도우 기본기능 정복하기</h1><img className="home-art" src={asset('title.png')} alt="산현중 1학년 윈도우 기본기능 정복하기. 태블릿을 든 하얀 페르시안 고양이. 말풍선: 윈도우는 처음이지? 함께하자" fetchPriority="high"/></section><section className="home-controls"><div className="home-copy"><strong>배우고 싶은 곳부터, 바로 시작!</strong><p>모아와 함께 직접 해 보며 컴퓨터 기본기를 익혀 봐.</p></div><div className="home-options"><label htmlFor="start-lesson">원하는 단원부터<select id="start-lesson" value="" onChange={e=>{if(e.target.value)move(Number(e.target.value));}}><option value="" disabled>단원을 선택하면 바로 시작해</option>{lessons.map(l=><option key={l.id} value={l.id}>{String(l.id).padStart(2,'0')} {l.title}</option>)}</select></label><button className="primary" onClick={()=>move(1)}>처음부터 시작하기</button></div></section></main>;
}

export function Academy() {
  const [hash,setHash]=useState(location.hash);
  useEffect(()=>{const changed=()=>setHash(location.hash);window.addEventListener('hashchange',changed);return()=>window.removeEventListener('hashchange',changed);},[]);
  const match=/^#lesson\/(\d+)(?:\/(\d+))?$/.exec(hash);
  const lesson=match?lessons.find(l=>l.id===Number(match[1])):null;
  const index=lesson?.steps?Math.min(Number(match?.[2]||0),lesson.steps.length-1):0;
  useEffect(()=>{document.title=lesson?`${lesson.title} | 산현중 윈도우 정복하기`:'산현중 1학년 윈도우 기본기능 정복하기';},[lesson]);
  return <><a className="skip-link" href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus();}}>본문으로 이동</a><div id="main-content" tabIndex={-1}>{lesson?<Lesson key={lesson.id} lesson={lesson} index={index}/>:<Home/>}</div></>;
}
