"""
agents.py
=========
Unified FastAPI application that replicates all 5 n8n workflow nodes:

  Node 1  – /gen-found          → Roadmap generator
  Node 2  – /tutor-prompt-generator → Tutor prompt generator
  Node 3  – /practice-generator → Practice / Quiz generator
  Node 4  – /evaluator          → Answer evaluator
  Node 5  – /mistake-analysis   → Mistake / diagnosis analyser

LLM backend: AWS Bedrock  –  meta.llama3-70b-instruct-v1:0  (us-east-1)
             called via boto3 (mirrors the CLI `aws bedrock-runtime converse` command)
"""

import json
import os
import re
import subprocess
import textwrap
from typing import Any

import boto3
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse

# Load environment variables
load_dotenv()

# ---------------------------------------------------------------------------
# AWS Bedrock client  (mirrors: aws bedrock-runtime converse ...)
# ---------------------------------------------------------------------------
MODEL_ID = "meta.llama3-70b-instruct-v1:0"
REGION    = os.getenv("AWS_DEFAULT_REGION", "us-east-1")

bedrock = boto3.client("bedrock-runtime", region_name=REGION)


def call_llm(
    messages: list[dict],
    system_prompt: str | None = None,
    max_tokens: int = 2048,
    temperature: float = 0.7,
) -> str:
    """
    Wraps boto3 bedrock_runtime.converse() – the SDK equivalent of:

        aws bedrock-runtime converse \\
          --model-id meta.llama3-70b-instruct-v1:0 \\
          --region us-east-1 \\
          --messages '[{"role":"user","content":[{"text":"..."}]}]'

    `messages` must be a list of dicts with keys "role" and "content".
    "content" can be a plain string or a list of Bedrock content blocks.
    Returns the assistant's reply as a plain string.
    """
    # Normalise messages → Bedrock converse format
    bedrock_messages = []
    for m in messages:
        role    = m["role"]
        content = m["content"]
        if isinstance(content, str):
            content = [{"text": content}]
        bedrock_messages.append({"role": role, "content": content})

    kwargs: dict[str, Any] = {
        "modelId": MODEL_ID,
        "messages": bedrock_messages,
        "inferenceConfig": {
            "maxTokens": max_tokens,
            "temperature": temperature,
        },
    }
    if system_prompt:
        kwargs["system"] = [{"text": system_prompt}]

    response = bedrock.converse(**kwargs)
    # Extract text from the first content block of the assistant turn
    output_blocks = response["output"]["message"]["content"]
    text = "".join(b.get("text", "") for b in output_blocks)
    return text


# ---------------------------------------------------------------------------
# Helper: strip markdown fences and parse JSON
# ---------------------------------------------------------------------------

def parse_json_response(raw: str) -> Any:
    cleaned = re.sub(r"```json", "", raw, flags=re.IGNORECASE)
    cleaned = re.sub(r"```", "", cleaned).strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise ValueError(f"Model returned invalid JSON: {exc}\n\nRaw:\n{raw}")


# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------

app = FastAPI(title="AI Tutor Agents", version="1.0.0")


# ===========================================================================
# NODE 1  –  /gen-found  (Roadmap generator)
# ===========================================================================

@app.post("/gen-found")
async def gen_found(request: Request):
    """
    Generate a week-by-week learning roadmap.

    Expected body:
        { "topic": "...", "level": "beginner|intermediate|advanced", "duration": 8 }
    """
    body = await request.json()
    topic    = body.get("topic", "")
    level    = body.get("level", "beginner")
    duration = body.get("duration", 8)

    system_prompt = textwrap.dedent("""
        You are an expert curriculum designer with deep knowledge of academic subjects
        across STEM, humanities, and professional fields. Given a subject name, generate
        a completely exhaustive and comprehensive learning roadmap for a complete beginner
        aiming to achieve mastery.

        Core Requirements:
        - Structure: Organize into phased progression
          (Prerequisites → Fundamentals → Intermediate → Advanced → Mastery/Projects).
        - Exhaustiveness: Cover all subtopics based on top university syllabi
          (MIT, Stanford, IITs) and authoritative resources.
        - Depth Hierarchy: Prerequisites, core topics (3–5 nesting levels),
          tools, algorithms/examples, common pitfalls.
        - Progression: Beginner-friendly with estimated time per phase.
        - Resources: 3–5 per phase (textbooks, free courses, practice sites).
        - Practice: Exercises, quizzes, projects per phase with a final capstone.
        - Length: 2000–5000 words.
        - Output: Respond with STRICT valid JSON only.
    """).strip()

    user_content = textwrap.dedent(f"""
        Create a structured learning roadmap for:
        Topic: {topic}
        Level: {level}
        Duration: {duration} weeks

        Return ONLY valid JSON in this exact format:
        {{
          "roadmap": [
            {{
              "week": 1,
              "title": "",
              "concepts": [],
              "outcomes": [],
              "difficulty": "beginner | intermediate | advanced"
            }}
          ]
        }}

        IMPORTANT: Ensure the roadmap has exactly {duration} entries (one per week).
    """).strip()

    messages = [{"role": "user", "content": user_content}]

    raw = call_llm(messages, system_prompt=system_prompt, max_tokens=2048, temperature=0.8)
    
    # DEBUG: Show LLM raw output
    print("\n" + "="*70)
    print("🤖 BEDROCK LLM RAW OUTPUT (Roadmap Generator)")
    print("="*70)
    print(f"Topic: {topic}")
    print(f"Level: {level}")
    print(f"Duration: {duration} weeks")
    print("-"*70)
    print(raw)
    print("="*70 + "\n")
    
    parsed = parse_json_response(raw)
    
    # DEBUG: Show parsed roadmap
    print("\n" + "="*70)
    print("📊 PARSED ROADMAP OUTPUT")
    print("="*70)
    print(f"Number of weeks generated: {len(parsed.get('roadmap', []))}")
    for i, week in enumerate(parsed.get('roadmap', [])[:3], 1):  # Show first 3 weeks
        print(f"Week {i}: {week.get('title', 'N/A')}")
    if len(parsed.get('roadmap', [])) > 3:
        print(f"... and {len(parsed['roadmap']) - 3} more weeks")
    print("="*70 + "\n")

    if not isinstance(parsed.get("roadmap"), list):
        raise HTTPException(status_code=500, detail="roadmap must be an array")

    return JSONResponse(content={"roadmap": parsed["roadmap"]})


# ===========================================================================
# NODE 2  –  /tutor-prompt-generator  (Tutor prompt builder)
# ===========================================================================

@app.post("/tutor-prompt-generator")
async def tutor_prompt_generator(request: Request):
    """
    Generate a tutor AI system prompt tailored to the learner's profile.

    Expected body:
        {
          "user_profile": { "name": "...", "learning_style": "guided|direct", ... },
          "current_lesson": { ... },
          "mistake_context": [ ... ]
        }
    """
    body = await request.json()
    user_profile    = body.get("user_profile", {})
    current_lesson  = body.get("current_lesson", {})
    mistake_context = body.get("mistake_context", [])

    meta_prompt = textwrap.dedent(f"""
        Role

        You are an expert prompt designer responsible for generating instructional
        prompts for a tutor AI.

        User Context

        User profile data: {json.dumps(user_profile)}

        Teaching Strategy

        If the user's learning style is guided, the tutor AI must use the Socratic Method:
        - Explain concepts in small, incremental steps
        - Ask thoughtful, probing questions after each step
        - Avoid delivering long, lecture-style explanations

        If the learning style is not guided, the tutor AI should:
        - Deliver a concise, information-dense explanation
        - Include a summary table at the end

        Lesson Context

        Current lesson topic: {json.dumps(current_lesson)}
        User's past mistakes: {json.dumps(mistake_context)}

        Error Handling Logic

        If the user's mistake indicates a conceptual misunderstanding or knowledge gap,
        the tutor must first reteach the missing concept before continuing with the
        current lesson. Otherwise, proceed directly with teaching the current lesson.

        Output Requirements

        Generate a prompt for tutor AI to teach that incorporates all of the above context.

        The response must be strictly valid JSON in the following format:
        {{
          "prompt": "String"
        }}
    """).strip()

    messages = [{"role": "user", "content": meta_prompt}]
    raw = call_llm(messages, max_tokens=2048, temperature=0.7)
    parsed = parse_json_response(raw)

    # Wrap in consistent envelope
    return JSONResponse(content={"prompt": json.dumps(parsed)})


# ===========================================================================
# NODE 3  –  /practice-generator  (Practice / Quiz generator)
# ===========================================================================

@app.post("/practice-generator")
async def practice_generator(request: Request):
    """
    Generate practice questions or a multiple-choice quiz.

    Expected body:
        {
          "topic": "...",
          "covered_units": ["unit1", "unit2"],
          "learning_depth": "introductory|intermediate|advanced",
          "test_mode": "practice|quiz",
          "num_questions": 5
        }
    """
    body = await request.json()
    topic          = body.get("topic", "")
    covered_units  = body.get("covered_units", [])
    learning_depth = body.get("learning_depth", "intermediate")
    test_mode      = body.get("test_mode", "practice")
    num_questions  = body.get("num_questions", 5)

    units_str = ", ".join(covered_units)

    if test_mode == "practice":
        user_prompt = textwrap.dedent(f"""
            Generate {num_questions} informal practice questions.

            Topic: {topic}
            Covered Units: {units_str}
            Learning Depth: {learning_depth}

            Rules:
            - Mix question types: short answer, conceptual, numerical, scenario-based
            - Answers should be 2–5 lines
            - Focus ONLY on covered units
            - Avoid trivial definitions

            Return JSON ONLY in this format:
            {{
              "type": "practice",
              "questions": [
                {{
                  "id": 1,
                  "question": "",
                  "question_type": "conceptual | numerical | scenario",
                  "difficulty": "easy | medium"
                }}
              ]
            }}
        """).strip()
    else:
        user_prompt = textwrap.dedent(f"""
            Generate {num_questions} quiz questions.

            Topic: {topic}
            Covered Units: {units_str}
            Learning Depth: {learning_depth}

            Rules:
            - Each question must have 4 options
            - Only one correct option
            - Test understanding, not memorization

            Return JSON ONLY in this format:
            {{
              "type": "quiz",
              "questions": [
                {{
                  "id": 1,
                  "question": "",
                  "options": ["", "", "", ""],
                  "correct_option": 0,
                  "difficulty": "easy | medium"
                }}
              ]
            }}
        """).strip()

    system_prompt = (
        "You are an educational assessment generator. "
        "Do not teach. Do not explain. Return STRICT valid JSON only."
    )
    messages = [{"role": "user", "content": user_prompt}]
    raw    = call_llm(messages, system_prompt=system_prompt, max_tokens=2048, temperature=0.8)
    parsed = parse_json_response(raw)

    return JSONResponse(content=parsed)


# ===========================================================================
# NODE 4  –  /evaluator  (Answer evaluator)
# ===========================================================================

@app.post("/evaluator")
async def evaluator(request: Request):
    """
    Evaluate user answers against questions and assign marks.

    Expected body:
        {
          "topic": "...",
          "questions": [ { "id": 1, "question": "...", "max_marks": 5 }, ... ],
          "user_answers": [ { "id": 1, "answer": "..." }, ... ]
        }
    """
    body = await request.json()
    topic        = body.get("topic", "")
    questions    = body.get("questions", [])
    user_answers = body.get("user_answers", [])

    evaluation_prompt = textwrap.dedent(f"""
        You are evaluating a formal exam.

        Topic: {topic}

        Questions:
        {json.dumps(questions, indent=2)}

        User Answers:
        {json.dumps(user_answers, indent=2)}

        Rules:
        - Evaluate conceptually
        - Assign marks per question
        - Be strict but fair
        - Do NOT teach or explain concepts

        Return STRICT JSON ONLY in this format:
        {{
          "score": 0,
          "max_score": 0,
          "results": [
            {{
              "id": 1,
              "marks_awarded": 0,
              "max_marks": 0,
              "verdict": "correct | partial | incorrect"
            }}
          ]
        }}
    """).strip()

    system_prompt = (
        "You are an exam evaluator. Be deterministic and strict. Return STRICT JSON only."
    )
    messages = [{"role": "user", "content": evaluation_prompt}]
    raw    = call_llm(messages, system_prompt=system_prompt, max_tokens=2048, temperature=0.2)
    parsed = parse_json_response(raw)

    return JSONResponse(content=parsed)


# ===========================================================================
# NODE 5  –  /mistake-analysis  (Mistake / diagnosis analyser)
# ===========================================================================

@app.post("/mistake-analysis")
async def mistake_analysis(request: Request):
    """
    Diagnose the type of mistakes a learner made and suggest revision focus.

    Expected body:
        {
          "topic": "...",
          "questions": [ { "id": 1, "question": "..." }, ... ],
          "user_answers": [ { "id": 1, "answer": "..." }, ... ]
        }
    """
    body = await request.json()
    topic        = body.get("topic", "")
    questions    = body.get("questions", [])
    user_answers = body.get("user_answers", [])

    analysis_prompt = textwrap.dedent(f"""
        You are an educational diagnostician.

        Topic: {topic}

        Questions:
        {json.dumps(questions, indent=2)}

        User Answers:
        {json.dumps(user_answers, indent=2)}

        Mistake category definitions (STRICT):

        1. conceptual
           - Wrong mental model
           - Confident but incorrect explanation

        2. misunderstanding
           - Partial understanding
           - Some correct ideas, but incomplete or vague

        3. careless
           - Concept is known
           - Mistake likely due to inattention or rushing
           - Often isolated when other answers show understanding

        4. knowledge_gap
           - No real understanding
           - Irrelevant or generic answer
           - Missing prerequisite knowledge

        Your task:
        - Analyze ALL answers together
        - Identify ONLY incorrect or partially correct answers
        - Assign EXACTLY ONE mistake_type per mistake
        - Explain why the mistake occurred (2–3 lines)
        - Suggest what to revise
        - DO NOT re-teach concepts

        Return STRICT JSON ONLY in this format:
        {{
          "analysis": [
            {{
              "id": 1,
              "mistake_type": "conceptual | misunderstanding | careless | knowledge_gap",
              "diagnosis": "",
              "revision_focus": ""
            }}
          ]
        }}
    """).strip()

    system_prompt = (
        "You analyze learner mistakes using strict diagnostic categories. "
        "Be concise and precise. Return STRICT JSON only."
    )
    messages = [{"role": "user", "content": analysis_prompt}]
    raw    = call_llm(messages, system_prompt=system_prompt, max_tokens=2048, temperature=0.2)
    parsed = parse_json_response(raw)

    return JSONResponse(content=parsed)


# ===========================================================================
# Entry point
# ===========================================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("agents:app", host="0.0.0.0", port=8000, reload=True)