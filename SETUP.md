# 설정 가이드

## 1. 환경 변수 설정

`.env` 파일을 생성하고 다음 내용을 추가하세요:

```
OPENAI_API_KEY=sk-your-actual-api-key-here
PORT=3000
```

## 2. Google Form 설정

### Google Form 생성

1. [Google Forms](https://forms.google.com/)에 접속하여 새 폼을 생성하세요.
2. 두 개의 질문을 추가하세요:
   - 질문 1: "대화 내용" (긴 답변 텍스트)
   - 질문 2: "피드백" (긴 답변 텍스트)

### Entry ID 확인

1. Google Form을 열고 "미리보기" 모드를 엽니다.
2. 브라우저 개발자 도구(F12)를 엽니다.
3. Network 탭에서 폼 제출을 시도합니다.
4. 제출 요청을 확인하고 FormData에서 entry ID를 찾습니다.
5. 또는 다음 방법을 사용할 수 있습니다:
   - Google Form의 HTML 소스를 확인
   - 브라우저 확장 프로그램 사용 (예: "Google Forms HTML ID Extractor")

### Form ID 확인

Google Form의 URL에서 Form ID를 추출하세요:
- URL 형식: `https://docs.google.com/forms/d/e/[FORM_ID]/viewform`
- 예: `https://docs.google.com/forms/d/e/1FAIpQLSdXyZ.../viewform`
- Form ID: `1FAIpQLSdXyZ...`

### 코드에 설정

`src/main.js` 파일을 열고 다음 줄을 수정하세요:

```javascript
const GOOGLE_FORM_ID = 'YOUR_FORM_ID'; // 실제 Form ID로 변경
```

## 3. 실행

1. 터미널 1에서 백엔드 서버 실행:
```bash
npm run server
```

2. 터미널 2에서 프론트엔드 개발 서버 실행:
```bash
npm run dev
```

3. 브라우저에서 `http://localhost:5173` 접속

## 4. 테스트

1. 챗봇과 대화를 시작하세요.
2. "대화 제출" 버튼을 클릭하여 Google Form에 제출되는지 확인하세요.
3. "피드백 생성 및 제출" 버튼을 클릭하여 피드백이 생성되고 제출되는지 확인하세요.
4. Google Form의 응답 시트에서 제출된 데이터를 확인하세요.

## 문제 해결

### CORS 오류
- 백엔드 서버가 실행 중인지 확인하세요.
- 브라우저 콘솔에서 오류 메시지를 확인하세요.

### Google Form 제출 실패
- Form ID가 올바른지 확인하세요.
- Entry ID가 올바른지 확인하세요.
- Google Form이 공개되어 있는지 확인하세요 (응답을 받을 수 있도록).

### ChatGPT API 오류
- API 키가 올바른지 확인하세요.
- API 키에 충분한 크레딧이 있는지 확인하세요.
- `.env` 파일이 올바른 위치에 있는지 확인하세요.

