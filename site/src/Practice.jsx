import React, {useState} from 'react';
import {finalChecklist, validateMail} from './lessons.js';

const sampleFile = `${import.meta.env.BASE_URL}practice.txt`;

function Quiz({step, onSuccess}) {
  const [choice,setChoice]=useState(null);
  const correct=choice===step.answer;
  if(correct)return <div className="quiz-area"><h3>{step.question}</h3><div className="feedback success" role="status"><strong>정답!</strong><p>{step.why}</p></div></div>;
  return <div className="quiz-area"><h3>{step.question}</h3><div className="choices">{step.choices.map((text,i)=><button key={text} className={`choice ${choice===i?correct?'correct':'incorrect':''}`} onClick={()=>{setChoice(i);if(i===step.answer)onSuccess();}}><span className="choice-letter">{String.fromCharCode(65+i)}</span>{text}</button>)}</div>{choice!==null&&<div className={`feedback ${correct?'success':'try'}`} role="status"><strong>{correct?'정답!':'다시 생각해 보자.'}</strong><p>{correct?step.why:step.tip}</p></div>}</div>;
}

function DocumentPractice({onSuccess}) {
  const [text,setText]=useState('안녕하세요. 나는 컴퓨터를 배우고 있어요.');
  const [saved,setSaved]=useState(null);
  const [notice,setNotice]=useState('');
  return <div className="practice"><div className="practice-toolbar">컴퓨터수업_자기소개.txt <span>{saved===text?'저장됨':'수정 중'}</span></div><label>자기소개 문장<textarea value={text} onChange={e=>setText(e.target.value)} rows={5}/></label><div className="button-row"><button className="primary" onClick={()=>{if(!text.trim()){setNotice('내용을 먼저 써 보자.');return;}setSaved(text);setNotice('저장했어. 문장을 조금 바꾼 뒤 다시 열기를 눌러 봐.');}}>저장하기</button><button disabled={saved===null} onClick={()=>{setText(saved);setNotice('마지막으로 저장한 내용이 다시 열렸어. 저장 결과 확인 성공!');onSuccess();}}>저장한 문서 다시 열기</button></div><p className="notice" role="status">{notice}</p><small>이 문서는 이 연습 화면에서만 유지돼. 실제 문서는 노트북이나 Drive에 저장해.</small></div>;
}

function BrowserPractice({onSuccess}) {
  const [address,setAddress]=useState('');
  const [opened,setOpened]=useState(false);
  const [message,setMessage]=useState('');
  return <div className="practice browser-practice"><div className="practice-toolbar">Chrome 주소창 연습 <span>가상 화면</span></div><form onSubmit={e=>{e.preventDefault();if(!/^(https?:\/\/)?(www\.)?goedu\.kr\/?$/i.test(address.trim())){setMessage('goedu.kr을 정확히 입력해 봐.');return;}setOpened(true);setMessage('주소 입력 성공! 이제 뒤로 가기로 돌아와 봐.');}}><button type="button" disabled={!opened} onClick={()=>{setOpened(false);setMessage('뒤로 가기 성공! 주소창과 페이지 이동을 구분했어.');onSuccess();}}>뒤로 가기</button><label className="address-label"><span className="sr-only">연습 주소창</span><input value={address} onChange={e=>setAddress(e.target.value)} placeholder="goedu.kr" autoComplete="off" spellCheck="false"/></label><button className="primary" type="submit">이동</button></form><div className="browser-body"><h3>{opened?'교육용 클라우드 지원시스템':'주소창에 사이트 주소를 입력해 봐.'}</h3><p>{opened?'가입과 로그인은 서로 다른 일이야. 이 화면은 주소 입력을 연습하는 모형이야.':'키보드 Enter를 눌러도 이동할 수 있어.'}</p></div><p className="notice" role="status">{message}</p></div>;
}

function UploadPractice({onSuccess}) {
  const [file,setFile]=useState(null);
  const [notice,setNotice]=useState('');
  return <div className="practice"><h3>연습 파일 운송 미션</h3><p>먼저 연습 파일을 받고, 파일 선택 창에서 그 파일을 찾아보자.</p><a className="button" href={sampleFile} download="산현중_연습과제.txt">연습 파일 다운로드</a><label className="file-picker">다운로드한 .txt 파일 선택<input type="file" accept=".txt" onChange={e=>{const f=e.target.files?.[0];setFile(f||null);if(f&&f.name.endsWith('.txt')){setNotice(`${f.name} 파일을 찾았어! 업로드할 파일 선택 성공.`);onSuccess();}else setNotice('연습용 .txt 파일을 찾아 골라 줘.');}}/></label>{file&&<p className="selected-file">선택한 파일: {file.name}</p>}<p className="notice" role="status">{notice}</p><small>여기서는 파일 선택만 연습해. 파일 내용은 읽거나 전송하지 않아.</small></div>;
}

function MailPractice({attachment=false,onSuccess}) {
  const [mail,setMail]=useState({recipient:'',subject:'',body:'',file:null});
  const [notice,setNotice]=useState('');
  const [sent,setSent]=useState(false);
  const update=(field,value)=>setMail(prev=>({...prev,[field]:value}));
  if(sent)return <div className="practice mail-done" role="status"><span className="success-label">연습 보낸편지함</span><h3>{mail.subject}</h3><p>받는 사람: {mail.recipient}</p><p className="mail-text">{mail.body}</p>{mail.file&&<p className="selected-file">첨부: {mail.file.name}</p>}<strong>연습 메일이 완성됐어!</strong><p>실제 Gmail에서도 보낸편지함을 확인해 보자. 여기서 작성한 메일은 실제 발송되지 않았어.</p></div>;
  return <form className="practice mail-practice" autoComplete="off" onSubmit={e=>{e.preventDefault();const error=validateMail(mail,attachment);if(error){setNotice(error);return;}setSent(true);onSuccess();}}><div className="practice-toolbar">가상 Gmail · 새 메일 <span>실제 발송 없음</span></div><label>받는 사람<input value={mail.recipient} onChange={e=>update('recipient',e.target.value)} placeholder="teacher@example.invalid" type="email" required autoComplete="off"/></label><label>제목<input value={mail.subject} onChange={e=>update('subject',e.target.value)} placeholder="예: 컴퓨터 수업 연습 과제" required/></label><label>본문<textarea value={mail.body} onChange={e=>update('body',e.target.value)} rows={5} placeholder="인사와 용건을 10글자 이상 써 봐." required/></label>{attachment&&<><a href={sampleFile} download="산현중_연습과제.txt">첨부할 연습 파일 받기</a><label className="file-picker">연습 파일 첨부<input type="file" accept=".txt" onChange={e=>{update('file',e.target.files?.[0]||null);setNotice('');}}/></label>{mail.file&&<div className="selected-file">{mail.file.name}<button type="button" onClick={()=>update('file',null)}>첨부 지우기</button></div>}</>}<p className="notice" role="status">{notice}</p><button className="primary" type="submit">연습 메일 보내기</button><small>실제 이메일 주소나 개인정보 대신 안내된 가상 정보를 사용해.</small></form>;
}

function SubmissionPractice({onSuccess}) {
  const [state,setState]=useState('empty');
  return <div className="practice"><div className="practice-toolbar">가상 학교 과제함 <span>연습 화면</span></div><h3>컴퓨터 연습 과제</h3><p>제출 파일: 산현중_연습과제.txt</p><div className={`submission-state ${state==='submitted'?'success':''}`} role="status">{state==='empty'?'아직 파일을 올리지 않았어.':state==='uploaded'?'파일 업로드 완료 · 아직 제출 전':'제출 완료 · 첨부 파일 확인 완료'}</div><div className="button-row"><button disabled={state!=='empty'} onClick={()=>setState('uploaded')}>연습 파일 올리기</button><button className="primary" disabled={state!=='uploaded'} onClick={()=>{setState('submitted');onSuccess();}}>최종 제출</button></div><small>실제 학교 사이트에서는 선생님이 정한 과제에 지정 파일을 올려야 해.</small></div>;
}

function SharePractice({onSuccess}) {
  const [access,setAccess]=useState('anyone');
  const [role,setRole]=useState('edit');
  const [notice,setNotice]=useState('');
  return <div className="practice"><h3>보고서.txt 공유 설정</h3><label>공유 대상<select value={access} onChange={e=>setAccess(e.target.value)}><option value="anyone">링크가 있는 모든 사람</option><option value="teacher">지정한 선생님</option></select></label><label>권한<select value={role} onChange={e=>setRole(e.target.value)}><option value="edit">편집 가능</option><option value="view">보기만 가능</option></select></label><button className="primary" onClick={()=>{if(access==='teacher'&&role==='view'){setNotice('필요한 사람에게 보기 권한만 주었어. 안전한 공유 성공!');onSuccess();}else setNotice('선생님이 보기만 하면 돼. 공유 대상과 권한을 다시 골라 보자.');}}>공유 설정 확인</button><p className="notice" role="status">{notice}</p><small>실제 Google Drive에서는 받는 사람의 계정 주소도 확인해.</small></div>;
}

function ChecklistPractice({onSuccess}) {
  const [checked,setChecked]=useState([]);
  return <div className="practice"><h3>실제 수업 최종 미션</h3><p>각 항목은 실제로 해 본 뒤 체크해. 어려우면 해당 단원을 다시 찾아도 괜찮아.</p><div className="checklist">{finalChecklist.map((text,i)=><label key={text}><input type="checkbox" checked={checked.includes(i)} onChange={e=>{const next=e.target.checked?[...checked,i]:checked.filter(x=>x!==i);setChecked(next);if(next.length===finalChecklist.length)onSuccess();}}/>{text}</label>)}</div><p className="notice" role="status">{checked.length} / {finalChecklist.length}개 확인</p></div>;
}

export function Practice({step,onSuccess}) {
  if(step.type==='quiz')return <Quiz step={step} onSuccess={onSuccess}/>;
  if(step.type==='document')return <DocumentPractice onSuccess={onSuccess}/>;
  if(step.type==='browser')return <BrowserPractice onSuccess={onSuccess}/>;
  if(step.type==='upload')return <UploadPractice onSuccess={onSuccess}/>;
  if(step.type==='email'||step.type==='attachment')return <MailPractice attachment={step.type==='attachment'} onSuccess={onSuccess}/>;
  if(step.type==='submission')return <SubmissionPractice onSuccess={onSuccess}/>;
  if(step.type==='share')return <SharePractice onSuccess={onSuccess}/>;
  if(step.type==='checklist')return <ChecklistPractice onSuccess={onSuccess}/>;
  return null;
}
