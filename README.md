<div align="center">
  <h1>🐾 VetVantage AI (The Paws & Pulse Platform)</h1>
  <p><strong>Intelligent Veterinary Triage, Pet Adoption Matching, and Medical Advice Powered by AI</strong></p>
  
  <p>
    <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white"/>
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white"/>
    <img alt="React" src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB"/>
    <img alt="Pinecone" src="https://img.shields.io/badge/Pinecone-142B49?style=for-the-badge"/>
    <img alt="Groq" src="https://img.shields.io/badge/Groq-f55036?style=for-the-badge"/>
  </p>

  <img src="docs/images/dashboard.png" width="800" alt="VetVantage AI Dashboard"/>
</div>

---

## 📸 App Gallery (Visual Tour)
Explore the clean, functional interface of VetVantage AI.

| Health Triage | Adoption Matcher | Vet Manual RAG |
| :---: | :---: | :---: |
| ![Triage](docs/images/triage.png) | ![Matcher](docs/images/matcher.png) | ![RAG](docs/images/rag.png) |

---

## 🏗️ System Architecture
VetVantage AI follows a modern AI-agentic architecture, leveraging a decoupled Full-Stack approach with Vector-Search as its core memory.

```mermaid
graph TD
    User([User / Pet Owner]) <--> Frontend[Next.js 14 Web App]
    Frontend <--> FastAPI[FastAPI Backend]

    subgraph "AI Core Logic"
        FastAPI <--> Triage[AI Triage Agent]
        FastAPI <--> Matcher[Semantic Matcher]
        FastAPI <--> RAG[Vet RAG Chatbot]
    end

    subgraph "Models & Engines"
        Triage <--> Gemini[Google Gemini Vision]
        Triage <--> Groq[Groq Llama 3.3]
        Matcher <--> HF[HuggingFace Embeddings]
        RAG <--> Groq
    end

    subgraph "Vector Memory"
        Matcher <--> Pinecone[(Pinecone Vector DB)]
        RAG <--> Pinecone
    end

    style Pinecone fill:#f9f,stroke:#333,stroke-width:2px
    style Groq fill:#f55036,color:#fff
    style Gemini fill:#4285F4,color:#fff
```

---

## 🌟 Overview
**VetVantage AI** is an intelligent full-stack platform designed to bridge the gap between pet owners and professional veterinary care. It leverages cutting-edge AI—including Computer Vision, Semantic Search, and Retrieval-Augmented Generation (RAG)—to provide immediate, data-driven insights for pet health and adoption.

## ✨ Core Features

### 🩺 1. AI Health Triage (Multimodal)
- **What it does**: Analyzes images of pet symptoms (skin, eyes, paws) and provides an instant severity assessment.
- **The Tech**: Uses **Gemini Vision** for image analysis, with a **Groq (Llama 3.3)** fallback for detailed triage logic.
- **Safety First**: Provides clear "Severity Scores" to help owners decide when an emergency vet visit is required.

### 🐕 2. Semantic Adoption Matcher
- **What it does**: Matches you with the perfect pet companion based on your unique lifestyle and home environment.
- **The Tech**: Uses **HuggingFace NLP** (`all-MiniLM-L6-v2`) to embed user descriptions and **Pinecone Vector Search** to find the best personality matches across a dataset of 100+ unique pet profiles.

### 📚 3. Veterinary Manual RAG
- **What it does**: A medical chatbot that provides answers grounded *only* in verified veterinary manuals.
- **The Tech**: Implements **RAG (Retrieval-Augmented Generation)**. It retrieves relevant medical context from Pinecone and synthesizes safe, cited answers using **Groq**.

![Powered by Groq & Pinecone](docs/images/branding.png)

---

## 🛠️ Technology Stack

| Component | Technology |
| :--- | :--- |
| **Frontend** | Next.js 14, React, CSS Modules (Clean, Performance-First Design) |
| **Backend** | FastAPI (Asynchronous Python) |
| **Vector DB** | Pinecone Serverless |
| **Models** | Groq (Llama 3.3 70B), Gemini Vision, Sentence-Transformers |

---

## 🚀 Getting Started

### 1. Project Setup
```bash
# Clone the repository
git clone https://github.com/yourusername/vetvantage-ai.git
cd vetvantage-ai

# Backend Setup
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python database.py     # Seed Pinecone with 100+ Dog Profiles

# Frontend Setup
cd ../frontend
npm install
```

### 2. Environment Variables
Create a `.env` in the `backend/` directory:
```env
GROQ_API_KEY=your_key
PINECONE_API_KEY=your_key
```

### 3. Running the App
- **Backend**: `python -m uvicorn main:app --reload` (Port 8000)
- **Frontend**: `npm run dev` (Port 3000/3002)

---

## 🛡️ Medical Disclaimer
VetVantage AI is a capstone project for informational purposes. AI triage and RAG responses should **never** replace the advice of a licensed veterinarian. Always seek professional care for your pets.

<div align="center">
  Developed for Capstone Project 2026. Made with ❤️ for pets and their owners.
</div>
