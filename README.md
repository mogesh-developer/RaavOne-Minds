<p align="center">
  <img src="assets/light_mode.png" alt="RaavOne Minds Banner" width="100%" />
</p>
<div align="center">

<h1>🧠 RaavOne Minds v1.5</h1>

</div>

<div align="center">

<h3>✨ Local-First Multi-Format RAG & OCR Assistant with RaavOne-Memory & Professional GUI</h3>

<p>
  <img alt="Version" src="https://img.shields.io/badge/Version-v1.5-black">
  <img alt="RaavOne Memory" src="https://img.shields.io/badge/SDK-RaavOne--Memory-6366f1">
  <img alt="React" src="https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Bundler-Vite-646CFF?logo=vite&logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white">
  <img alt="FAISS" src="https://img.shields.io/badge/VectorDB-FAISS-1f2937">
  <img alt="License" src="https://img.shields.io/badge/License-MIT-green">
</p>

<p><b>Multi-Format Uploads • OCR for Scans & Images • RaavOne-Memory SDK • ChatGPT Scope Selector • Collapsible Sidebar</b></p>

</div>

---

## 🆕 What's New in v1.5

- 🧠 **RaavOne-Memory SDK Integration**: Native SQLite memory system tracking conversation turns, persistent sessions, memory importance ratings (1-5), and user preferences.
- ✦ **ChatGPT-Style Context Scope Selector**: Flexible popover menu allowing users to switch retrieval scope between:
  - `✦ All Documents`: Full knowledge base RAG search
  - `☑ Selected Documents`: Multi-select specific documents via interactive checkboxes & live search
  - `📄 Current Document`: Target a single active file
  - `⚡ No Context (General AI)`: Direct LLM reasoning mode without document retrieval
- ➕ **Inline Attachment Button**: Circular `+` button placed inside the chat input bar for single-click document and OCR image uploads.
- ⚙️ **Unified Settings Modal**: Centralized application settings popup containing Theme Toggles, Markdown History Exporting, Chat Clearing, and System Context Resets.
- 📐 **Collapsible Sidebar**: One-click header toggle button (`PanelLeftClose` / `PanelLeftOpen`) to collapse the sidebar for maximum reading screen space.
- 🖤 **Pure Minimal Monochrome Aesthetic**: Pure black-and-white theme, zero colored gradients, refined typography (Sora, Inter, JetBrains Mono), and modern card layouts.

---

## 🆕 What's New in v1.4
- 🔍 **Hybrid Search**: Seamlessly combines keyword-based retrieval (dense/sparse) and semantic vector search to produce highly accurate, context-relevant results.

---

## 🚀 Why RaavOne Minds?

**RaavOne Minds** is a fast, secure, and UI-first **Retrieval-Augmented Generation (RAG)** assistant designed for understanding multiple documents with clarity and trust.

✅ Built for smooth research workflows  
✅ Designed with a clean dashboard-like interface  
✅ Integrated with `RaavOne-Memory` SDK for persistent context tracking  
✅ Provides page-level citations for every answer  
✅ Smart OCR engine for image-heavy & scanned documents  

---

## 🖼️ GUI & Scope Selector Highlights

### ✦ ChatGPT-Style Context Scope Selector
```text
┌───────────────────────────────────────────────┐
│ Context Scope                                 │
│                                               │
│ ✦  All Documents (6)                     ✓   │
│ ☑  Selected Documents (2)                     │
│ 📄 Current Document                           │
│ ⚡ No Context (General AI)                     │
│                                               │
│ ───────────────────────────────────────────── │
│                                               │
│ TARGET DOCUMENTS                              │
│ 🔍 Search documents...                        │
│                                               │
│ ☑ Resume (Master Profile).pdf                 │
│ ☑ Internship.pdf                              │
│ ☐ DBMS Assignment.docx                        │
│ ☐ madurai_companies.txt                       │
└───────────────────────────────────────────────┘
```

---

## ✨ Core Features

- ✅ **RaavOne-Memory Engine**: SQLite-backed session tracking, user preference memory, and memory importance ratings
- ✅ **Multi-Format & Image Support**: PDFs, Word, Markdown, Code, Plain Text, and Images
- ✅ **Automated OCR Integration**: Extract text from scans & images via OCR.space
- ✅ **Batch File Processing**: Select and process multiple files at once
- ✅ **Page-aware citation mapping**: Pinpoint exact sources for retrieved content
- ✅ **Dynamic Scope Selector**: Target all documents, custom multi-selected files, single file, or general AI
- ✅ **Local embeddings + FAISS vector indexing**: High-speed, local similarity search
- ✅ **Groq-powered low-latency LLM**: Rapid, accurate responses with multi-model fallback retry loop
- ✅ **Responsive React UI**: Collapsible sidebar, monochrome aesthetics, and settings modal

---

## 🧱 System Architecture

```text
┌─────────────────────────────────────────────────────────────┐
│                       User (GUI)                            │
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
       React + Vite Frontend                   │
               │                               │
┌──────────────▼───────────────────────────────▼──────────────┐
│                      FastAPI Backend                        │
├─────────────────────────────────────────────────────────────┤
│ Memory SDK             ──► RaavOne-Memory (SQLite DB)       │
│ Document Reader Engine ──► PyMuPDF / docx / Plain Text       │
│ OCR Engine             ──► OCR.space API (Scans & Images)   │
│ Text Chunking          ──► Recursive Text Splitter          │
│ Text Embedding         ──► MiniLM (SentenceTransformers)    │
│ Vector Retrieval       ──► FAISS Local Index                │
│ LLM Response           ──► Groq API (Fallback Retry Loop)  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend
- **React** & **Vite**
- **Custom CSS** (monochrome layout + responsive design system)
- **Lucide Icons** & **React Markdown**

### Backend
- **FastAPI**
- **RaavOne-Memory SDK** (`site-packages/app`)
- **FAISS** (Vector Indexing)
- **SentenceTransformers** (`all-MiniLM-L6-v2`)
- **PyMuPDF (Fitz)** & **python-docx**
- **OCR.space API** Integration
- **Groq Python SDK**

---

## ⚡ Quick Start

### 1) Backend

```bash
cd backend
```

Create virtual environment:

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

Install dependencies and run server:

```bash
pip install -r requirements.txt
uvicorn app.app:main --reload
```

Backend runs at: `http://127.0.0.1:8000`

---

### 2) Frontend

```bash
cd ../frontend/ui
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## 🔑 Environment Setup

Configure your API keys in `backend/.env`:

```env
GROQ_API_KEY=your_groq_api_key_here
OCR_SPACE_API_KEY=your_ocr_space_api_key_here
```

---

## 📂 Project Structure

```text
RaavOne-Minds/
├── backend/
│   ├── app/
│   │   ├── api/          # API routing (upload, chat, retrieve)
│   │   ├── core/         # Config and setup
│   │   ├── services/     # Parsing, OCR, embedding, memory service
│   │   │   ├── memory_service.py          # RaavOne-Memory SDK wrapper
│   │   │   ├── document_reader_service.py # Multi-format document parser
│   │   │   ├── ocr_service.py             # OCR.space API handler
│   │   │   └── embedding_service.py       # SentenceTransformers integration
│   │   └── vectordb/     # FAISS local index persistence
│   └── requirements.txt
└── frontend/
    └── ui/
        ├── src/
        │   ├── App.jsx   # Main UI + scope selector + settings state
        │   ├── App.css   # Monochrome styling, popover & modal layout
        │   └── main.jsx
        └── package.json
```

---

## 🔒 Privacy & Security

- Your documents remain in your local environment
- Embeddings and FAISS index are stored locally
- Conversation history is logged locally via `RaavOne-Memory`
- OCR image parsing uses secure API connections
- Only relevant retrieved chunks are sent for answer generation

---

## 📄 License

Open source project under the MIT License.

---

## 👨‍💻 Author

**Mogesh Developer**  
GitHub: https://github.com/mogesh-developer/RaavOne-Minds
