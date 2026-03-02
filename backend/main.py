from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
import os
import base64

from dotenv import load_dotenv
import io
from PIL import Image

load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="VetVantage AI API (Paws & Pulse)", version="1.0.0")

# CORS middleware to allow requests from the Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For development testing, restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Groq client
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

# Models
class ChatRequest(BaseModel):
    query: str

class AdoptionMatchRequest(BaseModel):
    lifestyle_description: str

@app.get("/")
def read_root():
    return {"message": "Welcome to the VetVantage AI API. The server is healthy."}

@app.post("/api/triage")
async def health_triage_multimodal(
    image: UploadFile = File(...),
    symptoms_description: str = Form(None)
):
    """
    FR-1 & FR-2: Analyze uploaded image of pet symptoms using Gemini Vision
    and provide a 'Severity Score' (Green/Yellow/Red).
    """
    try:
        contents = await image.read()
        
        # We'll try to use a Vision model if available, but fallback to a text model with Description
        # Standard Vision models: llama-3.2-11b-vision-preview, llama-3.2-90b-vision-preview
        # Since they appear decommissioned on some accounts, we'll use llama-3.3-70b-versatile as a high-quality fallback
        
        vision_model = "llama-3.2-11b-vision-preview" # Standard but might be decommissioned
        text_fallback_model = "llama-3.3-70b-versatile"
        
        prompt = f"""
        You are an expert veterinary triage AI assistant. A user has uploaded an image of their pet's symptoms.
        The user describes the symptoms as follows: {symptoms_description or "No description provided."}
        
        Analyze the description (and image if supported) to provide a triage assessment.
        Output exactly this and nothing else:
        Severity Score: [Green, Yellow, or Red]
        Analysis: [1-2 sentences explaining what you see and what it might be]
        
        Green = Non-urgent, monitor at home.
        Yellow = Moderate, schedule a vet visit soon.
        Red = Emergency, seek immediate veterinary care.
        """
        
        try:
            print("--- ATTEMPTING GROQ VISION ---")
            # Try vision first
            base64_image = base64.b64encode(contents).decode('utf-8')
            completion = client.chat.completions.create(
                model=vision_model,
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": prompt},
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/jpeg;base64,{base64_image}",
                                },
                            },
                        ],
                    }
                ],
                temperature=0,
                max_tokens=512,
            )
            print("--- GROQ VISION SUCCESS ---")
        except Exception as vision_err:
            print(f"!!! GROQ VISION FAILED !!!: {vision_err}")
            print(f"--- FALLING BACK TO TEXT ({text_fallback_model}) ---")
            # Fallback to text only
            completion = client.chat.completions.create(
                model=text_fallback_model,
                messages=[
                    {
                        "role": "user",
                        "content": prompt,
                    }
                ],
                temperature=0,
                max_tokens=512,
            )
            print("--- GROQ FALLBACK SUCCESS ---")
        
        text = completion.choices[0].message.content
        
        # Parse the response (basic string parsing)
        severity_score = "Unknown"
        analysis = "Could not parse analysis from AI."
        
        for line in text.split('\n'):
            if line.startswith('Severity Score:'):
                severity_score = line.replace('Severity Score:', '').strip()
            elif line.startswith('Analysis:'):
                analysis = line.replace('Analysis:', '').strip()
        
        return {
            "severity_score": severity_score,
            "analysis": analysis,
            "is_multimodal": "vision_err" not in locals() or not vision_err,
            "disclaimer": "This is an AI-generated triage and NOT a replacement for a licensed veterinarian. If symptoms worsen, seek professional help immediately."
        }
    except Exception as e:
        print(f"DEBUG: Groq Triage Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/adopt/match")
async def semantic_adoption_matcher(request: AdoptionMatchRequest):
    """
    FR-4 & FR-5: Match natural language queries against pet personality profiles 
    using sentence similarities (embeddings).
    """
    try:
        from database import init_pinecone
        from sentence_transformers import SentenceTransformer
        
        pc, index = init_pinecone()
        if not index:
            raise HTTPException(status_code=500, detail="Pinecone database not initialized or API key missing.")
            
        # Encode the user's lifestyle description locally
        model = SentenceTransformer('all-MiniLM-L6-v2')
        query_embedding = model.encode(request.lifestyle_description).tolist()
        
        # Query Pinecone specifically for 'pet_profile' metadata
        response = index.query(
            vector=query_embedding,
            top_k=3,
            include_metadata=True,
            filter={"type": {"$eq": "pet_profile"}}
        )
        
        # Format the matches for the frontend
        matches = []
        for match in response['matches']:
            meta = match['metadata']
            matches.append({
                "pet_name": meta.get("name", "Unknown"),
                "species": meta.get("species", "Unknown"),
                "breed": meta.get("breed", "Unknown"),
                "personality": meta.get("text", ""),
                "match_score": round(match['score'] * 100, 1) # Convert to percentage
            })
            
        return {
            "query": request.lifestyle_description,
            "matches": matches
        }
    except Exception as e:
        print(f"DEBUG: Adoption Matcher Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/vet/rag")
async def veterinary_rag_query(request: ChatRequest):
    """
    FR-6: Medical advice grounded in verified PDF dataset from Pinecone.
    """
    try:
        from database import init_pinecone
        from sentence_transformers import SentenceTransformer
        import os
        from groq import Groq
        
        pc, index = init_pinecone()
        if not index:
            raise HTTPException(status_code=500, detail="Pinecone database not initialized or API key missing.")
            
        # 1. Embed the user query
        model = SentenceTransformer('all-MiniLM-L6-v2')
        query_embedding = model.encode(request.query).tolist()
        
        # 2. Retrieve context from Pinecone (vet_manual metadata only)
        response = index.query(
            vector=query_embedding,
            top_k=2,
            include_metadata=True,
            filter={"type": {"$eq": "vet_manual"}}
        )
        
        contexts = []
        for match in response['matches']:
            meta = match['metadata']
            contexts.append(f"Topic: {meta.get('topic', 'Unknown')}\nDetails: {meta.get('text', '')}")
            
        combined_context = "\n\n".join(contexts)
        if not combined_context:
            combined_context = "No relevant veterinary information found."

        # 3. Synthesize response using Groq
        client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
        
        system_prompt = f"""
        You are an expert veterinary assistant. A user has a question about their pet's health.
        You MUST base your advice ONLY on the provided context from the official veterinary manual below.
        If the context does not contain the answer, say "I don't have information on that in my veterinary manual."
        Do not make up any medical advice. Keep your response concise, empathetic, and professional.
        Always include a disclaimer that you are an AI and not a substitute for a licensed veterinarian.
        
        --- VETERINARY MANUAL CONTEXT ---
        {combined_context}
        ---------------------------------
        """
        
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": request.query}
            ],
            temperature=0.2,
            max_tokens=600,
        )
        
        return {
            "query": request.query,
            "response": completion.choices[0].message.content,
            "sources": [match['metadata'].get('topic') for match in response['matches']]
        }
    except Exception as e:
        print(f"DEBUG: Vet RAG Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
