import time
import json
import os
from groq import Groq, RateLimitError
from app.core.config import settings

client = Groq(
    api_key=settings.groq_api_key
)

# List of models to try in order if one fails or returns empty response
MODELS_TO_TRY = [
    "groq/compound-mini",
    "openai/gpt-oss-20b",
    "qwen/qwen3.6-27b",
]

class AIService:

    def __init__(self):
        self.client = Groq(
            api_key=settings.groq_api_key
        )

    @staticmethod
    def _call_groq_with_retry(messages: list, temperature: float = 0, max_tokens: int = 512, max_retries: int = 3) -> str:
        """Executes Groq API chat completion with automatic model fallback & rate limit retry."""
        last_exception = None

        for model_name in MODELS_TO_TRY:
            for attempt in range(max_retries):
                try:
                    response = client.chat.completions.create(
                        model=model_name,
                        messages=messages,
                        temperature=temperature,
                        max_tokens=max_tokens,
                    )
                    content = response.choices[0].message.content or ""
                    content = content.strip()
                    if content:
                        return content
                    # If content is empty string, retry next model
                    print(f"Model {model_name} returned empty content, trying next model...")
                    break
                except RateLimitError as e:
                    print(f"Groq Rate Limit hit for {model_name} (attempt {attempt + 1}/{max_retries}). Waiting...")
                    last_exception = e
                    time.sleep(2 * (attempt + 1))
                except Exception as e:
                    print(f"Groq model {model_name} error ({e}), moving to next model...")
                    last_exception = e
                    break

        if last_exception:
            print("All models failed or rate limited:", last_exception)
        
        return "I couldn't process this request based on the uploaded document."

    @staticmethod
    def ask(context: str, question: str, history: list = None) -> str:
        if history is None:
            history = []

        # Construct a single unified system prompt to avoid API role conflicts
        system_prompt = (
            "You are a Retrieval-Augmented Generation (RAG) assistant.\n\n"
            "Answer ONLY using the provided document context below.\n\n"
            "Rules:\n"
            "- Do not use outside knowledge.\n"
            "- If the answer is not in the context, reply: \"I don't know based on the uploaded document.\"\n"
            "- Keep the answer clear, concise, and informative.\n\n"
            f"Document Context:\n{context if context.strip() else 'No relevant context found.'}"
        )

        messages = [
            {
                "role": "system",
                "content": system_prompt
            }
        ]

        # Add conversation history
        messages.extend(history)

        # Add current user question
        messages.append({
            "role": "user",
            "content": question
        })

        answer = AIService._call_groq_with_retry(messages, temperature=0, max_tokens=512)
        return answer if answer else "I don't know based on the uploaded document."

    @staticmethod
    def generate_title(question: str) -> str:
        prompt = (
            "Create a very short title (maximum 4 words) summarizing the following query.\n"
            "Do NOT include quotes, do NOT include markdown, and do NOT include any introductory text. Return only the title.\n\n"
            f"Query: {question}"
        )
        try:
            content = AIService._call_groq_with_retry(
                [{"role": "user", "content": prompt}],
                temperature=0.7,
                max_tokens=15
            )
            return content.strip().strip('"').strip("'")
        except Exception:
            return question[:30] + ("..." if len(question) > 30 else "")

    @staticmethod
    def generate_suggested_questions(chunks: list) -> list:
        if not chunks:
            return [
                "Summarize the key information in this document.",
                "What are the main findings or topics discussed?",
                "What action items or next steps are mentioned?"
            ]

        context = "\n\n".join(chunks)[:3000]

        prompt = (
            "Based on the following document context, generate exactly 3 professional, distinct, and high-quality questions "
            "that a user would want to ask about this content.\n"
            "Format the response strictly as a JSON array of strings, without markdown, without codeblocks, and without extra text. Example format:\n"
            '["Question 1?", "Question 2?", "Question 3?"]\n\n'
            f"Context:\n{context}"
        )
        try:
            content = AIService._call_groq_with_retry(
                [{"role": "user", "content": prompt}],
                temperature=0.7,
                max_tokens=150
            ).strip()
            
            if content.startswith("```"):
                lines = content.split("\n")
                if lines[0].startswith("```"):
                    lines = lines[1:]
                if lines[-1].startswith("```"):
                    lines = lines[:-1]
                content = "\n".join(lines).strip()

            questions = json.loads(content)
            if isinstance(questions, list) and len(questions) >= 3:
                return questions[:3]
        except Exception as e:
            print("Failed to generate suggested questions:", e)

        return [
            "Summarize the key information in this document.",
            "What are the main findings or topics discussed?",
            "What action items or next steps are mentioned?"
        ]