# 날씨 의상 추천 챗봇

날씨에 맞는 의상을 추천해주는 챗봇 애플리케이션입니다. ChatGPT API를 사용하여 대화를 생성하고, Google Forms에 대화 내용과 피드백을 제출합니다.

## 기능

1. **챗봇 대화**: 날씨 정보를 기반으로 의상을 추천받을 수 있습니다.
2. **대화 제출**: 대화 내용을 Google Form에 제출합니다 (entry.165740919).
3. **GPT 피드백**: 대화에 대한 GPT 피드백을 생성하고 Google Form에 제출합니다 (entry.2111868264).

## 설치 방법

1. 의존성 패키지 설치:
```bash
npm install
```

2. 환경 변수 설정:
   - `.env` 파일을 생성하고 다음 내용을 추가하세요:
```
VITE_OPENAI_API_KEY=your_openai_api_key_here
```
   - **중요**: Vite에서는 환경 변수에 `VITE_` 접두사를 붙여야 클라이언트에서 접근할 수 있습니다.
   - 환경 변수를 변경한 후에는 개발 서버를 재시작해야 합니다.

3. Google Form 설정:
   - Google Form을 생성하고 다음 entry ID를 사용하세요:
     - 대화 내용: `entry.165740919`
     - 피드백: `entry.2111868264`
   - Google Form의 URL에서 Form ID를 추출하세요:
     - 예: `https://docs.google.com/forms/d/e/1FAIpQLSd.../viewform`에서 `1FAIpQLSd...` 부분
   - `src/main.js` 파일의 `GOOGLE_FORM_ID` 변수에 Form ID를 설정하세요:
     ```javascript
     const GOOGLE_FORM_ID = '1FAIpQLSd...'; // 실제 Form ID로 변경
     ```
   - 또는 브라우저 콘솔에서 `setGoogleFormId('YOUR_FORM_ID')`를 실행할 수 있습니다.

## 실행 방법

1. 프론트엔드 개발 서버 실행:
```bash
npm run dev
```

2. 브라우저에서 `http://localhost:5173` 접속

**참고**: 이제 백엔드 서버가 필요하지 않습니다. 클라이언트에서 직접 OpenAI API를 호출합니다.

## 사용 방법

1. 챗봇과 대화를 시작하세요. 날씨 정보를 입력하면 의상을 추천받을 수 있습니다.
2. 대화가 끝나면 "대화 제출" 버튼을 클릭하여 Google Form에 제출합니다.
3. "피드백 생성 및 제출" 버튼을 클릭하면 GPT가 피드백을 생성하고 Google Form에 제출합니다.

## 프로젝트 구조

```
├── src/
│   ├── main.js       # 프론트엔드 메인 파일
│   ├── chatbot.js    # 챗봇 클래스 (OpenAI API 직접 호출)
│   ├── style.css     # 스타일시트
│   └── utils.js      # 유틸리티 함수
├── .env              # 환경 변수 (생성 필요)
├── env.example       # 환경 변수 예제
└── package.json      # 패키지 설정
```

## 주의사항

- **보안**: OpenAI API 키가 클라이언트 코드에 포함됩니다. 프로덕션 환경에서는 백엔드 서버를 사용하여 API 키를 보호하는 것이 좋습니다.
- ChatGPT API 키가 필요합니다. [OpenAI](https://platform.openai.com/)에서 발급받을 수 있습니다.
- Google Form의 entry ID가 올바르게 설정되어 있는지 확인하세요.
- 환경 변수를 변경한 후에는 개발 서버를 재시작해야 합니다.
- Google Form 제출은 `no-cors` 모드로 실행되므로, 브라우저에서 성공/실패 응답을 받을 수 없습니다. Google Form의 응답 시트에서 제출 여부를 확인하세요.
- Vite에서는 환경 변수에 `VITE_` 접두사를 붙여야 클라이언트에서 접근할 수 있습니다.

