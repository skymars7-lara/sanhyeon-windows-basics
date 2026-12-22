export const lessons = [
  {
    "id": 1,
    "title": "노트북과 윈도우 첫 만남",
    "group": "첫걸음",
    "desc": "바탕 화면·작업 표시줄·커서 찾기",
    "badge": "노트북 첫걸음",
    "simulator": 5
  },
  {
    "id": 2,
    "title": "마우스와 터치패드",
    "group": "첫걸음",
    "desc": "클릭·더블클릭·우클릭·끌어 놓기",
    "badge": "마우스 달인",
    "simulator": 0
  },
  {
    "id": 3,
    "title": "키보드와 문자 입력",
    "group": "첫걸음",
    "desc": "한/영 전환과 정확한 글자 입력",
    "badge": "키보드 마법사",
    "simulator": 3
  },
  {
    "id": 4,
    "title": "창 전환과 단축키",
    "group": "첫걸음",
    "desc": "복사·붙여넣기·저장·캡처·창 전환",
    "badge": "단축키 고수",
    "simulator": 1
  },
  {
    "id": 5,
    "title": "파일과 폴더 정리",
    "group": "파일과 문서",
    "desc": "파일 찾기·이동·이름 바꾸기·복원",
    "badge": "파일 정리사",
    "simulator": 2
  },
  {
    "id": 6,
    "title": "문서 작성과 저장",
    "group": "파일과 문서",
    "desc": "저장한 문서를 다시 열어 확인하기",
    "badge": "저장 달인",
    "simulator": 6
  },
  {
    "id": 19,
    "simulator": 7,
    "rescue": true,
    "title": "컴퓨터 응급실",
    "group": "문제 해결",
    "desc": "산현냥이의 구조 요청을 해결해요",
    "badge": "문제 해결사"
  },
  {
    "id": 17,
    "mission": true,
    "title": "최종 정복 미션",
    "group": "마무리",
    "desc": "1~6단원에서 배운 기능으로 발표 준비부터 노트북 종료까지",
    "badge": "윈도우 마스터",
    "simulator": 4
  }
].map((lesson,i)=>({...lesson,number:i+1}));
