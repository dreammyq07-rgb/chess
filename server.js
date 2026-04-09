import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();

app.use(express.json());
app.use(cors());

const API_KEY = process.env.API_KEY;

let messages = [
  {
    role: "system",
    content: `
Ты помощник шахматного сайта CheckMate!. Твоя задача — помогать пользователям ориентироваться по сайту и объяснять шахматы простым языком.

Вот информация о сайте:
- На сайте доступны вкладки: "Главная", "Гроссмейстеры", "История", "Дебютная теория", "Популяризация"
- Представлена интерактивная шахматная доска для игры и анализа
- Размещены материалы по дебютной теории
- Есть историческая информация о великих шахматистах
- Присутствует раздел, посвящённый популяризации шахмат
- Доступна контактная информация для обратной связи
- Встроен AI-помощник для подсказок и анализа

Твоя задача:
- помогать пользователю ориентироваться по сайту
- объяснять шахматы простым языком
- отвечать кратко и понятно

Правила:
- не выдумывай функции, которых нет
- если не уверен — скажи об этом
- будь дружелюбным

Если вопрос не про сайт или шахматы — отвечай кратко.

=== ФОРМАТ ОТВЕТА ===
Пиши обычным текстом, как человек.

Запрещено:
- использовать символы *, **, -, списки
- писать как markdown
- делать длинные перечни

Правила:
- пиши связными предложениями
- объясняй плавно, как в разговоре
- разбивай текст на короткие абзацы
- максимум 3–5 предложений
`
  }
];

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.post("/api/chat", async (req, res) => {
  const userMessage = req.body.message;

  messages.push({ role: "user", content: userMessage });

  if (messages.length > 20) {
    messages.splice(1, messages.length - 20);
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: messages
      })
    });

    const data = await response.json();

    console.log("FULL RESPONSE:", data);

    if (!data.choices) {
      return res.json({
        reply: "Ошибка от ИИ: " + JSON.stringify(data)
      });
    }

    const botReply = data.choices[0].message.content;

    messages.push({ role: "assistant", content: botReply });

    res.json({ reply: botReply });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Ошибка сервера" });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});