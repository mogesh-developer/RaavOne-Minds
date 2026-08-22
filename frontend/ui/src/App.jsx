import { useState, useRef, useEffect } from 'react';
import './App.css';
import MarkdownRenderer from './MarkdownRenderer';
import {
  MessageSquare,
  FileText,
  Image as ImageIcon,
  Plus,
  Upload,
  Download,
  Sun,
  Moon,
  Trash2,
  ChevronRight,
  BrainCircuit,
  Eye,
  RefreshCw,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  X,
  Sparkles,
  ChevronDown,
  Search,
  Check,
  CheckSquare,
  Zap
} from 'lucide-react';

function App() {
  const [activePdf, setActivePdf] = useState(null);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const [documents, setDocuments] = useState([]); // Array of { name, chunks, pages }
  const [contextMode, setContextMode] = useState('all'); // 'all' | 'selected' | 'current' | 'none'
  const [selectedDocNames, setSelectedDocNames] = useState([]);
  const [activeSingleDoc, setActiveSingleDoc] = useState('');
  const [docSearchQuery, setDocSearchQuery] = useState('');
  const [isContextPopoverOpen, setIsContextPopoverOpen] = useState(false);
  const contextPopoverRef = useRef(null);

  useEffect(() => {
    const handleClickOutsideContext = (e) => {
      if (contextPopoverRef.current && !contextPopoverRef.current.contains(e.target)) {
        setIsContextPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutsideContext);
    return () => document.removeEventListener('mousedown', handleClickOutsideContext);
  }, []);

  const getEffectiveDocParam = () => {
    if (contextMode === 'all') return 'all';
    if (contextMode === 'none') return 'none';
    if (contextMode === 'current') return activeSingleDoc || (documents[0]?.name || 'all');
    if (contextMode === 'selected') return selectedDocNames.length > 0 ? selectedDocNames.join(',') : 'all';
    return 'all';
  };

  const getContextScopeLabel = () => {
    if (contextMode === 'all') return `✦ All Documents (${documents.length})`;
    if (contextMode === 'none') return `⚡ General AI (No Docs)`;
    if (contextMode === 'current') {
      const docName = activeSingleDoc || documents[0]?.name || 'Current Doc';
      return `📄 ${docName.length > 18 ? docName.substring(0, 15) + '...' : docName}`;
    }
    if (contextMode === 'selected') return `☑ ${selectedDocNames.length} Selected`;
    return '✦ All Documents';
  };

  const [sidebarTab, setSidebarTab] = useState('chats'); // 'chats' | 'docs' | 'images'
  const [imgFiles, setImgFiles] = useState([]);
  const [uploadingImg, setUploadingImg] = useState(false);

  const [sessions, setSessions] = useState([]); // Array of { chat_id, title, document_name }
  const [chatId, setChatId] = useState(() => Math.random().toString(36).substring(2, 11));
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.innerWidth > 768);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAttachMenuOpen, setIsAttachMenuOpen] = useState(false);
  const attachMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (attachMenuRef.current && !attachMenuRef.current.contains(e.target)) {
        setIsAttachMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [queryText, setQueryText] = useState('');
  const [messages, setMessages] = useState([]);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [expandedSources, setExpandedSources] = useState({});

  const handleImgChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setImgFiles(Array.from(e.target.files));
    }
  };

  const handleImgUpload = async (e) => {
    e.preventDefault();
    if (!imgFiles || imgFiles.length === 0) return;

    setUploadingImg(true);
    const formData = new FormData();
    imgFiles.forEach(f => formData.append('files', f));

    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/documents/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Image upload failed');
      await response.json();
      await fetchDocuments();
      if (imgFiles.length === 1) {
        setContextMode('current');
        setActiveSingleDoc(imgFiles[0].name);
      }
      setImgFiles([]);
      setSidebarTab('images');
      if (window.innerWidth <= 768) setIsSidebarOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingImg(false);
    }
  };

  const autoUploadDocs = async (docFiles) => {
    if (!docFiles || docFiles.length === 0) return;
    setUploading(true);
    const formData = new FormData();
    docFiles.forEach(f => formData.append('files', f));
    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/documents/upload`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      await response.json();
      await fetchDocuments();
      if (docFiles.length === 1) {
        setContextMode('current');
        setActiveSingleDoc(docFiles[0].name);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const autoUploadImages = async (imageFiles) => {
    if (!imageFiles || imageFiles.length === 0) return;
    setUploadingImg(true);
    const formData = new FormData();
    imageFiles.forEach(f => formData.append('files', f));
    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/documents/upload`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Image upload failed');
      await response.json();
      await fetchDocuments();
      if (imageFiles.length === 1) {
        setContextMode('current');
        setActiveSingleDoc(imageFiles[0].name);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingImg(false);
    }
  };

  const isImgFile = (name) => ['.png', '.jpg', '.jpeg', '.webp', '.bmp'].some(ext => name.toLowerCase().endsWith(ext));
  const textDocuments = documents.filter(doc => !isImgFile(doc.name));
  const imageDocuments = documents.filter(doc => isImgFile(doc.name));

  const [isMono, setIsMono] = useState(() => localStorage.getItem('theme-mono') === 'true');

  useEffect(() => {
    if (isMono) {
      document.body.classList.add('theme-bw');
    } else {
      document.body.classList.remove('theme-bw');
    }
    localStorage.setItem('theme-mono', isMono);
  }, [isMono]);

  const toggleMonoTheme = () => {
    setIsMono(prev => !prev);
  };

  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme-dark');
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (isDark) {
      document.body.classList.add('dark-mode');
      document.body.classList.remove('light-mode');
    } else {
      document.body.classList.remove('dark-mode');
      document.body.classList.add('light-mode');
    }
    localStorage.setItem('theme-dark', isDark);
  }, [isDark]);

  const toggleDarkMode = () => {
    setIsDark(prev => !prev);
  };

  const chatEndRef = useRef(null);

  const BACKEND_URL = 'http://localhost:8000';

  const fetchDocuments = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/documents`);
      if (response.ok) {
        const data = await response.json();
        setDocuments(data);
      }
    } catch (err) {
      console.error('Failed to fetch documents:', err);
    }
  };

  const fetchSessions = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/chat/history/sessions`);
      if (response.ok) {
        const data = await response.json();
        setSessions(data);
      }
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
    }
  };

  const loadSessionMessages = async (id) => {
    setLoadingAnswer(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/chat/history/sessions/${id}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      }
    } catch (err) {
      console.error('Failed to load session messages:', err);
    } finally {
      setLoadingAnswer(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
    fetchSessions();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loadingAnswer]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!files || files.length === 0) return;

    setUploading(true);

    const formData = new FormData();
    files.forEach(f => {
      formData.append('files', f);
    });

    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/documents/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      await response.json();
      await fetchDocuments();
      if (files.length === 1) {
        setContextMode('current');
        setActiveSingleDoc(files[0].name);
      }
      setFiles([]);
      if (window.innerWidth <= 768) setIsSidebarOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const startNewChat = () => {
    const newId = Math.random().toString(36).substring(2, 11);
    setChatId(newId);
    setMessages([]);
    setContextMode('all');
    setActivePdf(null);
    if (window.innerWidth <= 768) setIsSidebarOpen(false);
  };

  const selectSession = (session) => {
    setChatId(session.chat_id);
    if (session.document_name && session.document_name !== 'all') {
      setContextMode('current');
      setActiveSingleDoc(session.document_name);
    } else {
      setContextMode('all');
    }
    setActivePdf(null);
    loadSessionMessages(session.chat_id);
    if (window.innerWidth <= 768) setIsSidebarOpen(false);
  };

  const handleDeleteSession = async (e, idToDelete) => {
    e.stopPropagation();
    try {
      const response = await fetch(`${BACKEND_URL}/api/v1/chat/history/sessions/${idToDelete}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        if (chatId === idToDelete) {
          startNewChat();
        }
        fetchSessions();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const submitQuery = async (text) => {
    if (!text.trim() || loadingAnswer) return;

    const userMessage = {
      role: 'user',
      text: text
    };

    setMessages(prev => [...prev, userMessage]);
    setQueryText('');
    setLoadingAnswer(true);

    try {
      const url = new URL(`${BACKEND_URL}/api/v1/chat/query`);
      url.searchParams.append('question', userMessage.text);
      url.searchParams.append('chat_id', chatId);

      const docParam = getEffectiveDocParam();
      if (docParam && docParam !== 'all') {
        url.searchParams.append('document_name', docParam);
      }

      const response = await fetch(url.toString(), {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Query failed');

      const data = await response.json();
      setLoadingAnswer(false);

      const fullAnswer = data.answer;
      const words = fullAnswer.split(" ");
      let currentText = "";
      let wordIdx = 0;

      // Add temporary streaming assistant message
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: '',
          sources: [],
          isStreaming: true
        }
      ]);

      const interval = setInterval(() => {
        if (wordIdx < words.length) {
          currentText += (wordIdx === 0 ? "" : " ") + words[wordIdx];
          setMessages(prev => {
            const updated = [...prev];
            const lastMsg = updated[updated.length - 1];
            if (lastMsg && lastMsg.role === 'assistant') {
              lastMsg.text = currentText;
            }
            return updated;
          });
          wordIdx++;
        } else {
          clearInterval(interval);
          setMessages(prev => {
            const updated = [...prev];
            const lastMsg = updated[updated.length - 1];
            if (lastMsg && lastMsg.role === 'assistant') {
              lastMsg.text = fullAnswer;
              lastMsg.sources = data.sources || [];
              delete lastMsg.isStreaming;
            }
            return updated;
          });
          fetchSessions();
        }
      }, 30);

    } catch (err) {
      console.error(err);
      setLoadingAnswer(false);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: 'Error processing request. Ensure the backend is running.',
          sources: []
        }
      ]);
    }
  };

  const handleQuerySubmit = (e) => {
    e.preventDefault();
    submitQuery(queryText);
  };

  const handleClearChat = () => {
    startNewChat();
  };

  const handleExportChat = () => {
    if (messages.length === 0) return;
    let markdown = `# Chat Session History\n\n`;
    messages.forEach((msg) => {
      const roleName = msg.role === 'user' ? 'You' : 'Assistant';
      markdown += `### ${roleName}\n${msg.text}\n\n`;
      if (msg.role === 'assistant' && msg.sources && msg.sources.length > 0) {
        markdown += `**Sources:**\n`;
        const uniqueSources = Array.from(new Set(msg.sources.map(src => `${src.document} (Page ${src.page || 1})`)));
        uniqueSources.forEach((srcStr) => {
          markdown += `- ${srcStr}\n`;
        });
        markdown += `\n`;
      }
    });

    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `chat_history_${chatId}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResetDatabase = async () => {
    if (!confirm('Clear chat memory and reset all documents?')) return;
    try {
      await fetch(`${BACKEND_URL}/api/v1/chat/clear`, {
        method: 'POST',
      });
      setMessages([]);
      setFile(null);
      setDocuments([]);
      setSessions([]);
      setSelectedDocName('all');
      startNewChat();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSource = (idx) => {
    setExpandedSources(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const activeDocStats = documents.find(doc => doc.name === getEffectiveDocParam());

  const [sampleQuestions, setSampleQuestions] = useState([
    "Summarize the key information in this document.",
    "What are the main findings or topics discussed?",
    "What action items or next steps are mentioned?"
  ]);

  useEffect(() => {
    const fetchSuggestedQuestions = async () => {
      try {
        const url = new URL(`${BACKEND_URL}/api/v1/chat/suggested-questions`);
        const docParam = getEffectiveDocParam();
        if (docParam && docParam !== 'all') {
          url.searchParams.append('document_name', docParam);
        }
        const response = await fetch(url.toString());
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length > 0) {
            setSampleQuestions(data);
          }
        }
      } catch (err) {
        console.error('Failed to fetch suggested questions:', err);
      }
    };

    fetchSuggestedQuestions();
  }, [contextMode, activeSingleDoc, selectedDocNames, documents]);

  return (
    <div className={`app-layout ${activePdf ? 'has-pdf-view' : ''}`}>
      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar Panel */}
      <aside className={`app-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <span>RaavOne Minds</span>
          <button onClick={startNewChat} className="new-chat-btn" title="Start New Chat" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Plus size={14} /> New
          </button>
        </div>

        {/* Sidebar Nav Tabs */}
        <div className="sidebar-tabs-nav">
          <button
            onClick={() => setSidebarTab('chats')}
            className={`sidebar-tab-pill ${sidebarTab === 'chats' ? 'active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <MessageSquare size={13} /> Chats ({sessions.length})
          </button>
          <button
            onClick={() => setSidebarTab('docs')}
            className={`sidebar-tab-pill ${sidebarTab === 'docs' ? 'active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <FileText size={13} /> Docs ({textDocuments.length})
          </button>
          <button
            onClick={() => setSidebarTab('images')}
            className={`sidebar-tab-pill ${sidebarTab === 'images' ? 'active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <ImageIcon size={13} /> Images ({imageDocuments.length})
          </button>
        </div>

        {/* Upload Action Panel */}
        {sidebarTab !== 'chats' && (
          <div className="sidebar-upload-section" style={{ padding: '12px 14px', borderBottom: 'var(--neo-border)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {sidebarTab === 'docs' && (
              <form onSubmit={handleUpload} className="sidebar-upload-form">
                <input
                  type="file"
                  id="sidebar-doc-upload"
                  accept=".pdf,.docx,.doc,.txt,.md,.csv,.json,.html"
                  multiple
                  onChange={handleFileChange}
                  className="hidden-input"
                />
                <label htmlFor="sidebar-doc-upload" className="upload-label-btn upload-label-doc" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                  <Upload size={13} />
                  {files.length > 0
                    ? (files.length === 1 ? (files[0].name.length > 18 ? `${files[0].name.substring(0, 15)}...` : files[0].name) : `${files.length} Docs Selected`)
                    : 'Upload Documents'}
                </label>
                {files.length > 0 && (
                  <button type="submit" className="sidebar-upload-btn" style={{ padding: '8px 10px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                    <Upload size={12} /> {uploading ? 'Uploading...' : 'Confirm Docs Upload'}
                  </button>
                )}
              </form>
            )}

            {sidebarTab === 'images' && (
              <form onSubmit={handleImgUpload} className="sidebar-upload-form">
                <input
                  type="file"
                  id="sidebar-img-upload"
                  accept=".png,.jpg,.jpeg,.webp,.bmp"
                  multiple
                  onChange={handleImgChange}
                  className="hidden-input"
                />
                <label htmlFor="sidebar-img-upload" className="upload-label-btn upload-label-img" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                  <Upload size={13} />
                  {imgFiles.length > 0
                    ? (imgFiles.length === 1 ? (imgFiles[0].name.length > 18 ? `${imgFiles[0].name.substring(0, 15)}...` : imgFiles[0].name) : `${imgFiles.length} Images Selected`)
                    : 'Upload Images'}
                </label>
                {imgFiles.length > 0 && (
                  <button type="submit" className="sidebar-upload-btn" style={{ backgroundColor: 'var(--accent-purple)', padding: '8px 10px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                    <Upload size={12} /> {uploadingImg ? 'Uploading...' : 'Confirm Images Upload'}
                  </button>
                )}
              </form>
            )}
          </div>
        )}

        {/* Sidebar Main Content List */}
        <div className="sidebar-list">
          {sidebarTab === 'chats' && (
            sessions.length === 0 ? (
              <div className="sidebar-empty">No past chats</div>
            ) : (
              sessions.map((sess) => (
                <div
                  key={sess.chat_id}
                  onClick={() => selectSession(sess)}
                  className={`sidebar-item ${chatId === sess.chat_id ? 'active' : ''}`}
                >
                  <span className="sidebar-item-title" title={sess.title} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <MessageSquare size={13} /> {sess.title}
                  </span>
                  <button
                    onClick={(e) => handleDeleteSession(e, sess.chat_id)}
                    className="sidebar-delete-btn"
                    title="Delete Chat"
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '4px' }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            )
          )}

          {sidebarTab === 'docs' && (
            textDocuments.length === 0 ? (
              <div className="sidebar-empty">No text documents uploaded</div>
            ) : (
              textDocuments.map((doc, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setContextMode('current');
                    setActiveSingleDoc(doc.name);
                    setActivePdf({ document: doc.name, page: 1 });
                  }}
                  className={`doc-item-card ${contextMode === 'current' && activeSingleDoc === doc.name ? 'active' : ''}`}
                >
                  <div className="doc-item-header">
                    <span className="doc-item-name" title={doc.name} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <FileText size={13} /> {doc.name}
                    </span>
                    <span className="doc-item-badge">{doc.pages}p</span>
                  </div>
                  <span style={{ fontSize: '10.5px', opacity: 0.65, fontWeight: 600 }}>
                    {doc.chunks} vectors indexed
                  </span>
                </div>
              ))
            )
          )}

          {sidebarTab === 'images' && (
            imageDocuments.length === 0 ? (
              <div className="sidebar-empty">No image documents uploaded</div>
            ) : (
              <div className="image-gallery-grid">
                {imageDocuments.map((imgDoc, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setContextMode('current');
                      setActiveSingleDoc(imgDoc.name);
                      setActivePdf({ document: imgDoc.name, page: 1 });
                    }}
                    className={`image-gallery-card ${contextMode === 'current' && activeSingleDoc === imgDoc.name ? 'active' : ''}`}
                    title={`Click to view & query ${imgDoc.name}`}
                  >
                    <div className="image-thumb-wrapper">
                      <img
                        src={`${BACKEND_URL}/api/v1/documents/${encodeURIComponent(imgDoc.name)}`}
                        alt={imgDoc.name}
                        className="image-thumb-img"
                      />
                    </div>
                    <span className="image-card-title">
                      {imgDoc.name}
                    </span>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
        <div className="sidebar-footer">
          <button onClick={() => setIsSettingsOpen(true)} className="settings-trigger-btn">
            <Settings size={14} /> Settings
          </button>
        </div>
      </aside>

      {/* Main chat window container */}
      <div className="main-content">
        {/* Top Header */}
        <header className="header">
          <div className="header-left">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="sidebar-toggle-btn"
              title={isSidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
              aria-label="Toggle Sidebar"
            >
              {isSidebarOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
            </button>
            <span className="brand-title">
              RaavOne Minds
            </span>
            {/* ChatGPT-style Context Scope Selector Popover */}
            <div className="context-scope-wrapper" ref={contextPopoverRef}>
              <button
                onClick={() => setIsContextPopoverOpen(!isContextPopoverOpen)}
                className="context-scope-btn"
                title="Change Context Scope"
              >
                <span>{getContextScopeLabel()}</span>
                <ChevronDown size={13} />
              </button>

              {isContextPopoverOpen && (
                <div className="context-scope-popover">
                  <div className="context-popover-title">Context Scope</div>

                  <div
                    className={`context-option-radio ${contextMode === 'all' ? 'active' : ''}`}
                    onClick={() => setContextMode('all')}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Sparkles size={14} /> All Documents ({documents.length})
                    </span>
                    {contextMode === 'all' && <Check size={14} />}
                  </div>

                  <div
                    className={`context-option-radio ${contextMode === 'selected' ? 'active' : ''}`}
                    onClick={() => setContextMode('selected')}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckSquare size={14} /> Selected Documents ({selectedDocNames.length})
                    </span>
                    {contextMode === 'selected' && <Check size={14} />}
                  </div>

                  <div
                    className={`context-option-radio ${contextMode === 'current' ? 'active' : ''}`}
                    onClick={() => setContextMode('current')}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FileText size={14} /> Current Document
                    </span>
                    {contextMode === 'current' && <Check size={14} />}
                  </div>

                  <div
                    className={`context-option-radio ${contextMode === 'none' ? 'active' : ''}`}
                    onClick={() => setContextMode('none')}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Zap size={14} /> No Context (General AI)
                    </span>
                    {contextMode === 'none' && <Check size={14} />}
                  </div>

                  {(contextMode === 'selected' || contextMode === 'current') && (
                    <>
                      <div className="context-divider" />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {contextMode === 'selected' ? `Target Documents (${selectedDocNames.length})` : 'Active Document'}
                        </span>
                        {contextMode === 'selected' && (
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              onClick={() => setSelectedDocNames(documents.map(d => d.name))}
                              style={{ background: 'none', border: 'none', color: 'var(--text-h)', fontSize: '11px', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                            >
                              Select All
                            </button>
                            <span style={{ color: 'var(--border)' }}>•</span>
                            <button
                              onClick={() => setSelectedDocNames([])}
                              style={{ background: 'none', border: 'none', color: 'var(--text)', fontSize: '11px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                            >
                              Clear
                            </button>
                          </div>
                        )}
                      </div>

                      <div style={{ position: 'relative', width: '100%', marginBottom: '8px' }}>
                        <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text)', opacity: 0.6 }} />
                        <input
                          type="text"
                          placeholder="Search documents..."
                          value={docSearchQuery}
                          onChange={(e) => setDocSearchQuery(e.target.value)}
                          className="context-doc-search"
                        />
                      </div>

                      <div className="context-doc-list">
                        {documents
                          .filter(doc => doc.name.toLowerCase().includes(docSearchQuery.toLowerCase()))
                          .map((doc, idx) => {
                            const isImg = isImgFile(doc.name);
                            if (contextMode === 'selected') {
                              const isChecked = selectedDocNames.includes(doc.name);
                              return (
                                <div
                                  key={idx}
                                  className={`context-doc-checkbox-item ${isChecked ? 'selected' : ''}`}
                                  onClick={() => {
                                    if (isChecked) {
                                      setSelectedDocNames(selectedDocNames.filter(n => n !== doc.name));
                                    } else {
                                      setSelectedDocNames([...selectedDocNames, doc.name]);
                                    }
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => {}}
                                  />
                                  <span className="doc-type-icon">
                                    {isImg ? <ImageIcon size={13} /> : <FileText size={13} />}
                                  </span>
                                  <span className="doc-title-text">
                                    {doc.name}
                                  </span>
                                  {doc.chunks && (
                                    <span className="doc-meta-badge">
                                      {doc.chunks}c
                                    </span>
                                  )}
                                </div>
                              );
                            } else {
                              const isSelected = (activeSingleDoc || documents[0]?.name) === doc.name;
                              return (
                                <div
                                  key={idx}
                                  className={`context-doc-checkbox-item ${isSelected ? 'selected' : ''}`}
                                  onClick={() => setActiveSingleDoc(doc.name)}
                                >
                                  <input
                                    type="radio"
                                    name="single-doc-choice"
                                    checked={isSelected}
                                    onChange={() => {}}
                                  />
                                  <span className="doc-type-icon">
                                    {isImg ? <ImageIcon size={13} /> : <FileText size={13} />}
                                  </span>
                                  <span className="doc-title-text">
                                    {doc.name}
                                  </span>
                                  {doc.chunks && (
                                    <span className="doc-meta-badge">
                                      {doc.chunks}c
                                    </span>
                                  )}
                                </div>
                              );
                            }
                          })}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button onClick={() => setIsSettingsOpen(true)} className="text-button" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Settings size={13} /> Settings
            </button>
          </div>
        </header>

        {/* Main chat window */}
        <main className="chat-window">
          {messages.length === 0 ? (
            <div className="empty-state">
              <h1 className="title-large">
                {contextMode === 'all'
                  ? 'Ask across all documents.'
                  : contextMode === 'none'
                  ? 'Ask RaavOne AI.'
                  : contextMode === 'selected'
                  ? `Ask ${selectedDocNames.length} selected document(s).`
                  : `Ask ${activeSingleDoc || 'active document'}.`}
              </h1>
              <p className="subtitle">
                {contextMode === 'all'
                  ? 'Querying across your entire indexed document knowledge base.'
                  : contextMode === 'none'
                  ? 'Direct LLM reasoning without RAG document retrieval.'
                  : contextMode === 'selected'
                  ? `Scoped retrieval active for ${selectedDocNames.length} chosen document(s).`
                  : `Retrieving answers specifically from "${activeSingleDoc || 'active document'}".`}
              </p>
              {documents.length > 0 && (
                <div className="samples-grid">
                  {sampleQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => submitQuery(q)}
                      className="sample-card"
                    >
                      <span className="sample-text">{q}</span>
                      <span className="sample-arrow">→</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="messages">
              {messages.map((msg, idx) => (
                <div key={idx} className={`message ${msg.role}`}>
                  <div className="meta-label">
                    {msg.role === 'user' ? 'You' : 'Assistant'}
                  </div>
                  <div className="content">
                    {msg.role === 'assistant' ? (
                      <MarkdownRenderer text={msg.text} />
                    ) : (
                      msg.text
                    )}
                  </div>
                  {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                    <div className="sources-container">
                      <div className="sources-simple-list" style={{ marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ fontWeight: '900', fontSize: '13px', color: 'var(--text-h)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Sources (Click to open)
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', paddingLeft: '4px' }}>
                          {Array.from(
                            new Map(msg.sources.map(src => [`${src.document}-${src.page || 1}`, src])).values()
                          ).map((src, sIdx) => {
                            const isImg = ['.png', '.jpg', '.jpeg', '.webp', '.bmp'].some(ext => src.document.toLowerCase().endsWith(ext));
                            return (
                              <button
                                key={sIdx}
                                onClick={() => setActivePdf({ document: src.document, page: src.page || 1 })}
                                className="source-chip-btn"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                              >
                                {isImg ? <ImageIcon size={12} /> : <FileText size={12} />} {src.document.length > 20 ? `${src.document.substring(0, 17)}...` : src.document} (P. {src.page || 1})
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        onClick={() => toggleSource(idx)}
                        className="sources-toggle"
                      >
                        {expandedSources[idx] ? 'Hide details' : `View detailed chunks (${msg.sources.length})`}
                      </button>
                      {expandedSources[idx] && (
                        <div className="sources-details">
                          {msg.sources.map((src, sIdx) => {
                            const isImg = ['.png', '.jpg', '.jpeg', '.webp', '.bmp'].some(ext => src.document.toLowerCase().endsWith(ext));
                            return (
                              <div
                                key={sIdx}
                                className="source-block clickable-source"
                                onClick={() => setActivePdf({ document: src.document, page: src.page || 1 })}
                                title="Click to view document side-by-side"
                              >
                                <div className="source-meta">
                                  <span className="source-doc" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    {isImg ? <ImageIcon size={12} /> : <FileText size={12} />} {src.document}
                                  </span>
                                  {src.page && <span className="source-page">Page: {src.page}</span>}
                                  <span className="source-score">Hybrid: {src.score?.toFixed(3) ?? ''}</span>
                                  <span className="source-score">Semantic: {src.semantic_score?.toFixed(3) ?? '0.000'}</span>
                                  <span className="source-score">Keyword: {src.keyword_score?.toFixed(3) ?? '0.000'}</span>
                                </div>
                                <p className="source-body">"{src.text}"</p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {loadingAnswer && (
                <div className="message assistant processing">
                  <div className="meta-label">Assistant</div>
                  <div className="content loading-text">thinking...</div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}
        </main>

        {/* Query Bar */}
        <footer className="footer">
          <form onSubmit={handleQuerySubmit} className="input-container">
            {/* Attachment Plus Button & Popover Menu */}
            <div className="attach-menu-wrapper" ref={attachMenuRef}>
              <button
                type="button"
                onClick={() => setIsAttachMenuOpen(!isAttachMenuOpen)}
                className="attach-plus-btn"
                title="Upload Document or Image"
              >
                <Plus size={16} />
              </button>

              {isAttachMenuOpen && (
                <div className="attach-popover">
                  <label htmlFor="popover-doc-upload" className="attach-popover-item">
                    <FileText size={14} /> Upload Documents
                  </label>
                  <input
                    type="file"
                    id="popover-doc-upload"
                    accept=".pdf,.docx,.doc,.txt,.md,.csv,.json,.html"
                    multiple
                    onChange={(e) => {
                      setIsAttachMenuOpen(false);
                      if (e.target.files && e.target.files.length > 0) {
                        autoUploadDocs(Array.from(e.target.files));
                      }
                    }}
                    className="hidden-input"
                  />

                  <label htmlFor="popover-img-upload" className="attach-popover-item">
                    <ImageIcon size={14} /> Upload Images (OCR)
                  </label>
                  <input
                    type="file"
                    id="popover-img-upload"
                    accept=".png,.jpg,.jpeg,.webp,.bmp"
                    multiple
                    onChange={(e) => {
                      setIsAttachMenuOpen(false);
                      if (e.target.files && e.target.files.length > 0) {
                        autoUploadImages(Array.from(e.target.files));
                      }
                    }}
                    className="hidden-input"
                  />
                </div>
              )}
            </div>

            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder={
                contextMode === 'all'
                  ? "Ask a question across all documents..."
                  : contextMode === 'none'
                  ? "Ask anything (General AI)..."
                  : contextMode === 'selected'
                  ? `Ask about ${selectedDocNames.length} selected document(s)...`
                  : `Ask about ${activeSingleDoc || 'active document'}...`
              }
              disabled={loadingAnswer}
              className="minimal-input"
            />
            <button
              type="submit"
              className={`send-arrow-circle ${!queryText.trim() || loadingAnswer ? 'hidden' : ''}`}
            >
              ↑
            </button>
          </form>
        </footer>
      </div>

      {/* Document / Image Viewer Side Panel */}
      {activePdf && (
        <aside className="pdf-viewer-panel">
          <div className="pdf-viewer-header">
            <span className="pdf-viewer-title">
              {['.png', '.jpg', '.jpeg', '.webp', '.bmp'].some(ext => activePdf.document.toLowerCase().endsWith(ext)) ? '🖼️' : '📄'} {activePdf.document.length > 25 ? `${activePdf.document.substring(0, 22)}...` : activePdf.document} (P. {activePdf.page})
            </span>
            <button onClick={() => setActivePdf(null)} className="pdf-viewer-close-btn" title="Close Panel">
              ×
            </button>
          </div>
          <div className="pdf-viewer-body">
            {['.png', '.jpg', '.jpeg', '.webp', '.bmp'].some(ext => activePdf.document.toLowerCase().endsWith(ext)) ? (
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', overflow: 'auto', gap: '12px' }}>
                <img
                  src={`${BACKEND_URL}/api/v1/documents/${encodeURIComponent(activePdf.document)}`}
                  alt={activePdf.document}
                  style={{ maxWidth: '100%', maxHeight: '85%', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}
                />
                <span style={{ fontSize: '12px', opacity: 0.7, fontWeight: 600 }}>{activePdf.document}</span>
              </div>
            ) : (
              <iframe
                src={`${BACKEND_URL}/api/v1/documents/${encodeURIComponent(activePdf.document)}#page=${activePdf.page}`}
                className="pdf-iframe"
                title="Document Viewer"
              />
            )}
          </div>
        </aside>
      )}

      {/* Settings Modal Dialog */}
      {isSettingsOpen && (
        <div className="modal-overlay" onClick={() => setIsSettingsOpen(false)}>
          <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
            <div className="settings-modal-header">
              <span className="settings-modal-title">
                <Settings size={16} /> Application Settings
              </span>
              <button onClick={() => setIsSettingsOpen(false)} className="modal-close-btn" title="Close Settings">
                <X size={16} />
              </button>
            </div>

            {/* Appearance Section */}
            <div className="settings-group">
              <span className="settings-group-label">Appearance</span>
              <div className="settings-row">
                <span className="settings-row-label">Theme Mode</span>
                <button onClick={toggleDarkMode} className="text-button" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  {isDark ? <Sun size={13} /> : <Moon size={13} />} {isDark ? 'Switch to Light' : 'Switch to Dark'}
                </button>
              </div>
            </div>

            {/* Chat Management Section */}
            <div className="settings-group">
              <span className="settings-group-label">Chat Session</span>
              <button
                onClick={() => {
                  handleExportChat();
                  setIsSettingsOpen(false);
                }}
                disabled={messages.length === 0}
                className="settings-btn"
                style={{ opacity: messages.length === 0 ? 0.5 : 1, cursor: messages.length === 0 ? 'not-allowed' : 'pointer' }}
              >
                <Download size={14} /> Export Chat History (.md)
              </button>
              <button
                onClick={() => {
                  handleClearChat();
                  setIsSettingsOpen(false);
                }}
                disabled={messages.length === 0}
                className="settings-btn"
                style={{ opacity: messages.length === 0 ? 0.5 : 1, cursor: messages.length === 0 ? 'not-allowed' : 'pointer' }}
              >
                <Trash2 size={14} /> Clear Current Chat
              </button>
            </div>

            {/* System Maintenance Section */}
            <div className="settings-group">
              <span className="settings-group-label">System Maintenance</span>
              <button
                onClick={() => {
                  setIsSettingsOpen(false);
                  handleResetDatabase();
                }}
                className="settings-btn settings-danger-btn"
              >
                <RefreshCw size={14} /> Reset System Context & Memory
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
