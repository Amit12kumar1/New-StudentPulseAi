import os
import json
import httpx
from typing import Dict, Any, List, Optional
from app.core.config import settings

class AIService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY", "")
        self.model = settings.GEMINI_MODEL or "gemini-2.0-flash"
        self.endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent"

    @property
    def is_available(self) -> bool:
        return bool(self.api_key and len(self.api_key.strip()) > 5)

    async def _call_gemini(self, prompt: str, system_instruction: str = "") -> Optional[str]:
        if not self.is_available:
            return None

        url = f"{self.endpoint}?key={self.api_key}"
        payload = {
            "contents": [
                {
                    "parts": [{"text": prompt}]
                }
            ],
            "generationConfig": {
                "temperature": 0.2,
                "maxOutputTokens": 2048,
                "responseMimeType": "application/json"
            }
        }
        if system_instruction:
            payload["systemInstruction"] = {
                "parts": [{"text": system_instruction}]
            }

        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.post(url, json=payload)
                if response.status_code == 200:
                    data = response.json()
                    candidates = data.get("candidates", [])
                    if candidates and "content" in candidates[0]:
                        parts = candidates[0]["content"].get("parts", [])
                        if parts and "text" in parts[0]:
                            return parts[0]["text"]
        except Exception as e:
            # Safe failure fallback - never crash if Gemini is unreachable
            print(f"[AIService Warning] Gemini call failed: {e}. Falling back to deterministic rules.")
            return None
        return None

    async def explain_skill_gap(self, role: str, strong: List[str], improving: List[str], missing: List[str]) -> Dict[str, Any]:
        """Provides concise, constructive educational analysis explaining the skill gaps."""
        system_prompt = (
            "You are StudentPulse AI's Career Guidance Engine. "
            "Analyze the student's current skills against industry expectations. "
            "Return valid JSON with key 'insights' containing an explainable paragraph and key 'focus_areas' as an array of top 3 priorities. "
            "Never invent qualifications or guarantee placement."
        )
        user_prompt = f"""
Target Role: {role}
Verified / Strong Skills: {', '.join(strong) if strong else 'None recorded yet'}
Skills Requiring Improvement: {', '.join(improving) if improving else 'None'}
Missing Required Skills: {', '.join(missing) if missing else 'None'}

Provide transparent, constructive guidance on why these gaps matter and what the student should tackle first.
Respond with JSON:
{{
  "insights": "Detailed constructive explanation...",
  "focus_areas": ["Priority 1", "Priority 2", "Priority 3"]
}}
"""
        raw_json = await self._call_gemini(user_prompt, system_prompt)
        if raw_json:
            try:
                parsed = json.loads(raw_json)
                if "insights" in parsed:
                    return parsed
            except Exception:
                pass

        # Deterministic rule-based fallback
        priority_focus = (missing[:2] + improving[:1]) or ["Core fundamentals", "Framework practice"]
        missing_desc = f"Key skills to acquire include {', '.join(missing[:3])}." if missing else "You have acquired all baseline skills for this role."
        improving_desc = f"Skills requiring deeper hands-on practice include {', '.join(improving[:3])}." if improving else ""

        fallback_insight = (
            f"For the {role} career pathway, your foundational strengths provide a solid base. "
            f"{missing_desc} {improving_desc} "
            f"Focus on practical project implementation and verified technical assessments to demonstrate readiness."
        )
        return {
            "insights": fallback_insight.strip(),
            "focus_areas": priority_focus,
            "is_fallback": True
        }

    async def evaluate_interview_answer(
        self,
        role: str,
        category: str,
        question: str,
        student_answer: str,
        difficulty: str,
        hint: str = "",
        model_answer: str = ""
    ) -> Dict[str, Any]:
        """Evaluates student interview answer using Gemini or transparent keyword-based rubric."""
        system_prompt = (
            "You are a technical interview evaluator on StudentPulse AI. "
            "Evaluate student answers objectively on a 0-100 scale based on technical accuracy, clarity, and completeness. "
            "Return JSON only. Do not claim to be an official employer evaluation."
        )
        user_prompt = f"""
Job Role: {role}
Category: {category}
Difficulty: {difficulty}
Question: {question}
Key Topics Expected: {hint or 'Core concepts, tradeoffs, and concrete examples'}
Student's Submitted Answer:
\"\"\"{student_answer}\"\"\"

Provide an objective evaluation. Respond ONLY in valid JSON:
{{
  "score": 75.0,
  "feedback": "Concise summary of candidate's response quality...",
  "strengths": "Identified correct concepts...",
  "missing_concepts": "Key terminology or architectural tradeoffs missed...",
  "improved_answer": "Model comprehensive response demonstrating best practices..."
}}
"""
        raw_json = await self._call_gemini(user_prompt, system_prompt)
        if raw_json:
            try:
                parsed = json.loads(raw_json)
                if "score" in parsed and "feedback" in parsed:
                    parsed["score"] = round(float(max(0, min(100, parsed["score"]))), 1)
                    parsed["is_fallback"] = False
                    return parsed
            except Exception:
                pass

        # Transparent concept-keyword + depth deterministic rubric evaluator
        import re
        answer_lower = student_answer.strip().lower()
        words = answer_lower.split()
        word_count = len(words)

        # Extract meaningful technical keywords from hint & model_answer
        stop_words = {
            "the", "and", "for", "that", "with", "this", "from", "are", "was", "were",
            "into", "when", "what", "how", "why", "mention", "discuss", "explain", "use",
            "uses", "using", "used", "can", "will", "would", "should", "could", "like",
            "such", "more", "most", "both", "each", "also", "only", "once", "then", "than",
            "their", "there", "these", "those", "have", "has", "had", "not", "but", "about",
            "between", "within", "occurs", "occur", "define", "defines", "makes", "make",
            "creates", "create", "provides", "provide", "all", "new", "vs", "etc", "over",
            "into", "its", "it's", "your", "you", "they", "them", "while", "where", "which"
        }

        # Prioritize hint keywords first (exact key concepts), then supplement from model_answer
        source_text = f"{hint} {model_answer}".lower()
        stop_words.update({
            "method", "structure", "briefly", "describe", "answer", "choices", "exact",
            "context", "project", "based", "level", "using", "across", "within", "always",
            "never", "ensure", "ensures", "allowing", "allows", "such", "many", "much",
            "where", "while", "other", "first", "second", "steps", "things", "good", "best"
        })
        raw_tokens = re.findall(r"[a-z0-9_@#+\-]{3,}", source_text)
        expected_keywords = []
        seen = set()
        for tok in raw_tokens:
            clean = tok.strip(".,;:()[]\"'-")
            if len(clean) >= 3 and clean not in stop_words and clean not in seen and not clean.isdigit():
                seen.add(clean)
                expected_keywords.append(clean)
        expected_keywords = expected_keywords[:10]

        # Match keywords with light stemming (prefix match of length >= 5 for plurals/verb forms)
        def _kw_matches(kw: str, text: str) -> bool:
            if kw in text:
                return True
            if len(kw) >= 5 and kw[:5] in text:
                return True
            return False

        matched = [kw for kw in expected_keywords if _kw_matches(kw, answer_lower)]
        missing = [kw for kw in expected_keywords if not _kw_matches(kw, answer_lower)]

        keyword_ratio = (len(matched) / len(expected_keywords)) if expected_keywords else 0.5
        depth_score = min(1.0, word_count / 32.0)
        raw_score = (keyword_ratio * 60.0) + (depth_score * 40.0)

        if word_count < 6:
            raw_score = min(raw_score, 25.0)
        elif word_count < 14:
            raw_score = min(raw_score, 55.0)

        score = round(max(15.0, min(98.0, raw_score)), 1)

        if score >= 75:
            feedback = (
                f"Strong response ({word_count} words). You accurately covered {len(matched)}/{len(expected_keywords)} "
                f"core technical concepts for this {difficulty.lower()} {role} question."
            )
        elif score >= 50:
            feedback = (
                f"Solid foundation ({word_count} words). You touched on {len(matched)}/{len(expected_keywords)} "
                f"expected concepts. Expanding on the missing terminology and tradeoffs will raise your answer to interview-ready level."
            )
        else:
            feedback = (
                f"Brief or incomplete response ({word_count} words). Try structuring your answer with definition, "
                f"how it works internally, tradeoffs, and a practical example."
            )

        strengths = (
            f"Covered key concepts: {', '.join(matched[:6])}."
            if matched
            else "Attempt submitted clearly; begin by anchoring your answer in core terminology."
        )
        missing_str = (
            f"Consider incorporating: {', '.join(missing[:6])}."
            if missing
            else "All major expected keywords were addressed; add production edge cases to stand out."
        )
        improved = model_answer.strip() if model_answer and model_answer.strip() else (
            f"In a professional {role} interview for this topic, explain definition, underlying mechanism, "
            f"trade-offs, and a concrete example: '{question}'."
        )

        return {
            "score": score,
            "feedback": feedback,
            "strengths": strengths,
            "missing_concepts": missing_str,
            "improved_answer": improved,
            "is_fallback": True
        }

ai_service = AIService()
