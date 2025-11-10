import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

// 서버 시작 전 API 키 확인
if (!process.env.OPENAI_API_KEY) {
  console.error('❌ 오류: OPENAI_API_KEY가 설정되지 않았습니다.');
  console.error('💡 .env 파일에 OPENAI_API_KEY를 설정하세요.');
  console.error('💡 예: OPENAI_API_KEY=sk-your-api-key-here');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 서버 상태 확인 엔드포인트
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    hasApiKey: !!process.env.OPENAI_API_KEY
  });
});

// OpenAI 클라이언트 초기화
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ChatGPT API를 통한 메시지 생성
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: messages,
      temperature: 0.7,
    });

    const response = completion.choices[0].message.content;

    res.json({ message: response });
  } catch (error) {
    console.error('OpenAI API error:', error);
    
    // 더 자세한 에러 정보 제공
    let errorMessage = 'Failed to generate response';
    let statusCode = 500;
    
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        errorMessage = 'OpenAI API 키가 유효하지 않습니다. .env 파일을 확인하세요.';
        statusCode = 401;
      } else if (error.message.includes('rate limit')) {
        errorMessage = 'API 사용량 제한에 도달했습니다. 잠시 후 다시 시도하세요.';
        statusCode = 429;
      } else if (error.message.includes('insufficient_quota')) {
        errorMessage = 'API 할당량이 부족합니다. OpenAI 계정을 확인하세요.';
        statusCode = 402;
      } else {
        errorMessage = error.message;
      }
    }
    
    res.status(statusCode).json({ 
      error: errorMessage, 
      details: error.message,
      type: error.constructor.name
    });
  }
});

// GPT 피드백 생성
app.post('/api/feedback', async (req, res) => {
  try {
    const { conversation } = req.body;

    if (!conversation) {
      return res.status(400).json({ error: 'Conversation is required' });
    }

    const feedbackPrompt = `다음은 날씨에 맞는 의상을 추천받은 대화 내용입니다. 
이 대화에 대한 전문적이고 건설적인 피드백을 제공해주세요. 
피드백에는 의상 추천의 적절성, 날씨와의 연관성, 실용성 등을 평가해주세요.

대화 내용:
${conversation}

피드백:`;

    const completion = await openai.chat.completions.create({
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
      temperature: 0.7,
    });

    const feedback = completion.choices[0].message.content;

    res.json({ feedback });
  } catch (error) {
    console.error('OpenAI API error:', error);
    
    // 더 자세한 에러 정보 제공
    let errorMessage = 'Failed to generate feedback';
    let statusCode = 500;
    
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        errorMessage = 'OpenAI API 키가 유효하지 않습니다. .env 파일을 확인하세요.';
        statusCode = 401;
      } else if (error.message.includes('rate limit')) {
        errorMessage = 'API 사용량 제한에 도달했습니다. 잠시 후 다시 시도하세요.';
        statusCode = 429;
      } else if (error.message.includes('insufficient_quota')) {
        errorMessage = 'API 할당량이 부족합니다. OpenAI 계정을 확인하세요.';
        statusCode = 402;
      } else {
        errorMessage = error.message;
      }
    }
    
    res.status(statusCode).json({ 
      error: errorMessage, 
      details: error.message,
      type: error.constructor.name
    });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server is running on http://localhost:${PORT}`);
  console.log(`📝 API endpoints:`);
  console.log(`   POST http://localhost:${PORT}/api/chat`);
  console.log(`   POST http://localhost:${PORT}/api/feedback`);
});

