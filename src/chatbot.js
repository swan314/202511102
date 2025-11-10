// 챗봇 관리 클래스
export class Chatbot {
  constructor(googleFormId = null) {
    this.conversation = [];
    // OpenAI API 키 (Vite 환경 변수에서 가져오기)
    this.apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    this.apiUrl = 'https://api.openai.com/v1/chat/completions';
    
    // Google Form ID 설정
    this.googleFormId = googleFormId || '1FAIpQLSd9jNoQPCUiR4LBF0vwrEqHrmSzOl1O74Jwz1uRMz45NucJ7w';
    this.googleFormUrl = `https://docs.google.com/forms/d/e/${this.googleFormId}/formResponse`;
    this.conversationEntryId = 'entry.165740919';
    this.feedbackEntryId = 'entry.2111868264';
    
    // 로컬 스토리지에 제출된 데이터 저장 (데이터 조회용)
    this.storageKey = 'submitted_form_data';
    
    // API 키 확인
    if (!this.apiKey) {
      console.warn('⚠️ VITE_OPENAI_API_KEY가 설정되지 않았습니다. .env 파일을 확인하세요.');
    }
    
    this.initializeSystemMessage();
  }

  // Google Form ID 설정
  setGoogleFormId(formId) {
    this.googleFormId = formId;
    this.googleFormUrl = `https://docs.google.com/forms/d/e/${formId}/formResponse`;
  }

  initializeSystemMessage() {
    this.systemMessage = {
      role: 'system',
      content: `당신은 날씨에 맞는 의상을 추천해주는 친절한 패션 어시스턴트입니다. 
사용자에게 날씨 정보를 물어보고, 그에 맞는 의상을 추천해주세요.
대화는 자연스럽고 친근하게 진행하세요. 
날씨, 온도, 날씨 상태(맑음, 비, 눈 등)에 대해 질문하고, 그에 맞는 상의, 하의, 아우터, 신발, 액세서리 등을 추천해주세요.`
    };
  }

  // 메시지 추가
  addMessage(role, content) {
    this.conversation.push({ role, content });
  }

  // ChatGPT API를 통한 응답 생성
  async getChatResponse(userMessage) {
    try {
      // API 키 확인
      if (!this.apiKey) {
        throw new Error('OpenAI API 키가 설정되지 않았습니다. .env 파일에 VITE_OPENAI_API_KEY를 설정하세요.');
      }

      this.addMessage('user', userMessage);

      const messages = [
        this.systemMessage,
        ...this.conversation.map(msg => ({
          role: msg.role,
          content: msg.content
        }))
      ];

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: messages,
          temperature: 0.7
        }),
      });

      if (!response.ok) {
        // 에러 응답의 상세 정보 가져오기
        let errorMessage = `API 오류 (상태 코드: ${response.status})`;
        try {
          const errorData = await response.json();
          if (errorData.error) {
            errorMessage = errorData.error.message || errorData.error.type || errorMessage;
            
            // 특정 에러 메시지 처리
            if (errorData.error.message?.includes('API key')) {
              errorMessage = 'OpenAI API 키가 유효하지 않습니다. .env 파일을 확인하세요.';
            } else if (errorData.error.message?.includes('rate limit')) {
              errorMessage = 'API 사용량 제한에 도달했습니다. 잠시 후 다시 시도하세요.';
            } else if (errorData.error.message?.includes('insufficient_quota')) {
              errorMessage = 'API 할당량이 부족합니다. OpenAI 계정을 확인하세요.';
            }
          }
        } catch (e) {
          // JSON 파싱 실패 시 상태 텍스트 사용
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      
      // 응답 구조 확인
      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        throw new Error('API 응답 형식이 올바르지 않습니다.');
      }

      const assistantMessage = data.choices[0].message.content;
      this.addMessage('assistant', assistantMessage);

      return assistantMessage;
    } catch (error) {
      console.error('Error getting chat response:', error);
      throw error;
    }
  }

  // Google Form에 대화 내용 제출
  async submitConversationToGoogleForm() {
    try {
      const conversationText = this.conversation
        .map(msg => `${msg.role === 'user' ? '사용자' : '챗봇'}: ${msg.content}`)
        .join('\n\n');

      const formData = new FormData();
      formData.append(this.conversationEntryId, conversationText);

      // no-cors 모드로 제출 (응답을 받을 수 없음)
      const response = await fetch(this.googleFormUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: formData,
      });

      // 로컬 스토리지에 제출 데이터 저장
      this.saveSubmittedData({
        type: 'conversation',
        data: conversationText,
        timestamp: new Date().toISOString(),
      });

      return true;
    } catch (error) {
      console.error('Error submitting to Google Form:', error);
      throw error;
    }
  }
  
  // 제출된 데이터를 로컬 스토리지에 저장
  saveSubmittedData(data) {
    try {
      const existingData = this.getSubmittedData();
      existingData.push(data);
      localStorage.setItem(this.storageKey, JSON.stringify(existingData));
    } catch (error) {
      console.error('Error saving submitted data:', error);
    }
  }
  
  // 제출된 데이터 가져오기
  getSubmittedData() {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting submitted data:', error);
      return [];
    }
  }
  
  // 제출된 데이터 초기화
  clearSubmittedData() {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      console.error('Error clearing submitted data:', error);
    }
  }

  // GPT 피드백 생성 및 Google Form에 제출
  async generateAndSubmitFeedback() {
    try {
      // API 키 확인
      if (!this.apiKey) {
        throw new Error('OpenAI API 키가 설정되지 않았습니다. .env 파일에 VITE_OPENAI_API_KEY를 설정하세요.');
      }

      // 대화 내용을 텍스트로 변환
      const conversationText = this.conversation
        .map(msg => `${msg.role === 'user' ? '사용자' : '챗봇'}: ${msg.content}`)
        .join('\n\n');

      const feedbackPrompt = `다음은 날씨에 맞는 의상을 추천받은 대화 내용입니다. 
이 대화에 대한 전문적이고 건설적인 피드백을 제공해주세요. 
피드백에는 의상 추천의 적절성, 날씨와의 연관성, 실용성 등을 평가해주세요.

대화 내용:
${conversationText}

피드백:`;

      // GPT 피드백 생성
      const feedbackResponse = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: '당신은 패션 및 날씨 기반 의상 추천 전문가입니다. 건설적이고 전문적인 피드백을 제공합니다.',
            },
            {
              role: 'user',
              content: feedbackPrompt,
            },
          ],
          temperature: 0.7
        }),
      });

      if (!feedbackResponse.ok) {
        let errorMessage = `API 오류 (상태 코드: ${feedbackResponse.status})`;
        try {
          const errorData = await feedbackResponse.json();
          if (errorData.error) {
            errorMessage = errorData.error.message || errorData.error.type || errorMessage;
          }
        } catch (e) {
          errorMessage = feedbackResponse.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const feedbackData = await feedbackResponse.json();
      
      if (!feedbackData.choices || !feedbackData.choices[0] || !feedbackData.choices[0].message) {
        throw new Error('API 응답 형식이 올바르지 않습니다.');
      }

      const feedback = feedbackData.choices[0].message.content;

      // Google Form에 피드백 제출
      const formData = new FormData();
      formData.append(this.feedbackEntryId, feedback);

      // no-cors 모드로 제출 (응답을 받을 수 없음)
      const formResponse = await fetch(this.googleFormUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: formData,
      });

      // 로컬 스토리지에 제출 데이터 저장
      this.saveSubmittedData({
        type: 'feedback',
        data: feedback,
        timestamp: new Date().toISOString(),
      });

      return feedback;
    } catch (error) {
      console.error('Error generating and submitting feedback:', error);
      throw error;
    }
  }

  // 대화 내용 가져오기
  getConversation() {
    return this.conversation;
  }

  // 대화 초기화
  reset() {
    this.conversation = [];
    this.initializeSystemMessage();
  }
}

