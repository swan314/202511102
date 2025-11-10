import './style.css';
import { Chatbot } from './chatbot.js';

// Google Form ID 설정
// URL: https://docs.google.com/forms/d/e/1FAIpQLSd9jNoQPCUiR4LBF0vwrEqHrmSzOl1O74Jwz1uRMz45NucJ7w/formResponse
const GOOGLE_FORM_ID = '1FAIpQLSd9jNoQPCUiR4LBF0vwrEqHrmSzOl1O74Jwz1uRMz45NucJ7w';

// 챗봇 인스턴스 생성
const chatbot = new Chatbot(GOOGLE_FORM_ID);

// API 키 확인
if (!import.meta.env.VITE_OPENAI_API_KEY) {
  console.warn('⚠️ VITE_OPENAI_API_KEY가 설정되지 않았습니다.');
  console.warn('💡 .env 파일에 VITE_OPENAI_API_KEY를 설정하세요.');
  console.warn('💡 예: VITE_OPENAI_API_KEY=sk-your-api-key-here');
}

// UI 요소
const app = document.querySelector('#app');
const chatContainer = document.createElement('div');
const chatMessages = document.createElement('div');
const inputContainer = document.createElement('div');
const messageInput = document.createElement('input');
const sendButton = document.createElement('button');
const submitButton = document.createElement('button');
const feedbackButton = document.createElement('button');
const viewDataButton = document.createElement('button');
const loadingIndicator = document.createElement('div');

// 스타일 및 클래스 설정
app.className = 'chat-app';
chatContainer.className = 'chat-container';
chatMessages.className = 'chat-messages';
inputContainer.className = 'input-container';
messageInput.className = 'message-input';
sendButton.className = 'send-button';
submitButton.className = 'submit-button';
feedbackButton.className = 'feedback-button';
viewDataButton.className = 'view-data-button';
loadingIndicator.className = 'loading-indicator';

// 요소 구성
messageInput.type = 'text';
messageInput.placeholder = '메시지를 입력하세요...';
sendButton.textContent = '전송';
submitButton.textContent = '대화 제출';
feedbackButton.textContent = '피드백 생성 및 제출';
viewDataButton.textContent = '제출된 데이터 보기';
loadingIndicator.textContent = '처리 중...';
loadingIndicator.style.display = 'none';

inputContainer.appendChild(messageInput);
inputContainer.appendChild(sendButton);

chatContainer.appendChild(chatMessages);
chatContainer.appendChild(inputContainer);
const buttonContainer = document.createElement('div');
buttonContainer.style.cssText = 'display: flex; flex-wrap: wrap; gap: 8px; padding: 0 12px 12px 12px;';
buttonContainer.appendChild(submitButton);
buttonContainer.appendChild(feedbackButton);
buttonContainer.appendChild(viewDataButton);
chatContainer.appendChild(buttonContainer);
chatContainer.appendChild(loadingIndicator);

app.appendChild(chatContainer);

// 메시지 표시 함수
function displayMessage(role, content) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role}`;
  
  const roleLabel = document.createElement('div');
  roleLabel.className = 'message-role';
  roleLabel.textContent = role === 'user' ? '사용자' : '챗봇';
  
  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';
  contentDiv.textContent = content;
  
  messageDiv.appendChild(roleLabel);
  messageDiv.appendChild(contentDiv);
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 로딩 표시
function showLoading(show) {
  loadingIndicator.style.display = show ? 'block' : 'none';
}

// 초기 메시지
displayMessage('assistant', '안녕하세요! 날씨에 맞는 의상을 추천해드리는 챗봇입니다. 오늘 날씨는 어떤가요?');

// 메시지 전송
async function sendMessage() {
  const message = messageInput.value.trim();
  if (!message) return;

  displayMessage('user', message);
  messageInput.value = '';
  showLoading(true);
  sendButton.disabled = true;

  try {
    const response = await chatbot.getChatResponse(message);
    displayMessage('assistant', response);
  } catch (error) {
    // 더 자세한 에러 메시지 표시
    const errorMessage = error.message || '알 수 없는 오류가 발생했습니다.';
    displayMessage('assistant', `⚠️ 오류: ${errorMessage}\n\n자세한 내용은 브라우저 콘솔을 확인하세요.`);
    console.error('상세 오류 정보:', error);
    
    // 사용자에게 유용한 안내 메시지
    if (errorMessage.includes('API 키') || errorMessage.includes('VITE_OPENAI_API_KEY')) {
      console.error('💡 해결 방법: .env 파일에 VITE_OPENAI_API_KEY가 올바르게 설정되어 있는지 확인하세요.');
      console.error('💡 Vite 개발 서버를 재시작해야 환경 변수 변경이 적용됩니다.');
    } else if (errorMessage.includes('API') || errorMessage.includes('OpenAI')) {
      console.error('💡 해결 방법: .env 파일에 VITE_OPENAI_API_KEY가 올바르게 설정되어 있는지 확인하세요.');
    }
  } finally {
    showLoading(false);
    sendButton.disabled = false;
    messageInput.focus();
  }
}

// 대화 제출
async function submitConversation() {
  if (chatbot.getConversation().length === 0) {
    alert('제출할 대화 내용이 없습니다.');
    return;
  }

  showLoading(true);
  submitButton.disabled = true;

  try {
    await chatbot.submitConversationToGoogleForm();
    alert('대화 내용이 Google Form에 성공적으로 제출되었습니다!');
  } catch (error) {
    alert('제출 중 오류가 발생했습니다. 다시 시도해주세요.');
    console.error('Error:', error);
  } finally {
    showLoading(false);
    submitButton.disabled = false;
  }
}

// 피드백 생성 및 제출
async function generateAndSubmitFeedback() {
  if (chatbot.getConversation().length === 0) {
    alert('피드백을 생성할 대화 내용이 없습니다.');
    return;
  }

  showLoading(true);
  feedbackButton.disabled = true;

  try {
    const feedback = await chatbot.generateAndSubmitFeedback();
    displayMessage('assistant', `[피드백]\n\n${feedback}\n\n피드백이 Google Form에 제출되었습니다.`);
    alert('피드백이 성공적으로 생성되고 Google Form에 제출되었습니다!');
  } catch (error) {
    alert('피드백 생성 중 오류가 발생했습니다. 다시 시도해주세요.');
    console.error('Error:', error);
  } finally {
    showLoading(false);
    feedbackButton.disabled = false;
  }
}

// 이벤트 리스너
sendButton.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    sendMessage();
  }
});
submitButton.addEventListener('click', submitConversation);
feedbackButton.addEventListener('click', generateAndSubmitFeedback);
viewDataButton.addEventListener('click', showSubmittedData);

// Google Form ID 설정 함수 (브라우저 콘솔에서 사용 가능)
function setGoogleFormId(formId) {
  chatbot.setGoogleFormId(formId);
  console.log('Google Form ID가 설정되었습니다:', formId);
}

// 제출된 데이터 보기
function showSubmittedData() {
  const data = chatbot.getSubmittedData();
  
  // 모달 생성
  const modal = document.createElement('div');
  modal.className = 'data-viewer';
  
  const modalContent = document.createElement('div');
  modalContent.className = 'data-viewer-content';
  
  const modalHeader = document.createElement('div');
  modalHeader.className = 'data-viewer-header';
  
  const modalTitle = document.createElement('h2');
  modalTitle.className = 'data-viewer-title';
  modalTitle.textContent = '제출된 데이터';
  
  const closeButton = document.createElement('button');
  closeButton.className = 'data-viewer-close';
  closeButton.textContent = '×';
  closeButton.addEventListener('click', () => {
    document.body.removeChild(modal);
  });
  
  modalHeader.appendChild(modalTitle);
  modalHeader.appendChild(closeButton);
  
  const modalBody = document.createElement('div');
  modalBody.className = 'data-viewer-body';
  
  if (data.length === 0) {
    const emptyMessage = document.createElement('div');
    emptyMessage.className = 'data-viewer-empty';
    emptyMessage.textContent = '제출된 데이터가 없습니다.';
    modalBody.appendChild(emptyMessage);
  } else {
    data.forEach((item, index) => {
      const dataItem = document.createElement('div');
      dataItem.className = 'data-item';
      
      const itemHeader = document.createElement('div');
      itemHeader.className = 'data-item-header';
      
      const itemType = document.createElement('div');
      itemType.className = 'data-item-type';
      itemType.textContent = item.type === 'conversation' ? '대화 내용' : '피드백';
      
      const itemTime = document.createElement('div');
      itemTime.className = 'data-item-time';
      itemTime.textContent = new Date(item.timestamp).toLocaleString('ko-KR');
      
      itemHeader.appendChild(itemType);
      itemHeader.appendChild(itemTime);
      
      const itemContent = document.createElement('div');
      itemContent.className = 'data-item-content';
      itemContent.textContent = item.data;
      
      dataItem.appendChild(itemHeader);
      dataItem.appendChild(itemContent);
      modalBody.appendChild(dataItem);
    });
  }
  
  const modalActions = document.createElement('div');
  modalActions.className = 'data-viewer-actions';
  
  const clearButton = document.createElement('button');
  clearButton.className = 'data-viewer-button danger';
  clearButton.textContent = '데이터 초기화';
  clearButton.addEventListener('click', () => {
    if (confirm('모든 제출 데이터를 삭제하시겠습니까?')) {
      chatbot.clearSubmittedData();
      document.body.removeChild(modal);
      alert('데이터가 삭제되었습니다.');
    }
  });
  
  modalActions.appendChild(clearButton);
  
  modalContent.appendChild(modalHeader);
  modalContent.appendChild(modalBody);
  modalContent.appendChild(modalActions);
  modal.appendChild(modalContent);
  
  // 모달 외부 클릭 시 닫기
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      document.body.removeChild(modal);
    }
  });
  
  document.body.appendChild(modal);
}

// 전역으로 노출 (필요시 브라우저 콘솔에서 사용)
window.setGoogleFormId = setGoogleFormId;
window.chatbot = chatbot; // 디버깅용
