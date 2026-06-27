import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ApiClient from '../services/api';
import Editor from '@monaco-editor/react';
import ReactECharts from 'echarts-for-react';
import { 
  Database, Sparkles, Terminal, MessageSquare, 
  BarChart3, History, FolderHeart, Settings, 
  LogOut, Plus, RefreshCw, Play, ShieldAlert,
  Download, Copy, Check, ChevronDown, ChevronRight,
  Search, Filter, Trash2, Heart, FolderPlus, Pin,
  User, CheckCircle, Lightbulb, FileSpreadsheet, Eye,
  Loader2, AlertCircle, Maximize2, Move, ArrowRight
} from 'lucide-react';

export default function DashboardLayout() {
  const navigate = useNavigate();
  const { user, logout, updateProfile, deleteAccount } = useAuth();
  
  // Navigation State
  const [activeTab, setActiveTab] = useState('chat'); // home, chat, workspace, databases, schema, history, saved, dashboards, settings
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);

  // Global Connection State
  const [connections, setConnections] = useState([]);
  const [activeConnectionId, setActiveConnectionId] = useState('sandbox'); // 'sandbox' or connectionId
  const [activeSchema, setActiveSchema] = useState(null);
  const [schemaLoading, setSchemaLoading] = useState(false);

  // Fetch connections
  const fetchConnections = async () => {
    try {
      const res = await ApiClient.get('/databases');
      if (res.success) {
        setConnections(res.connections);
      }
    } catch (err) {
      console.error('Failed to load connections:', err);
    }
  };

  // Fetch schema for active connection
  const fetchSchema = async (connId) => {
    setSchemaLoading(true);
    try {
      const res = await ApiClient.get(`/databases/${connId}/schema`);
      if (res.success) {
        setActiveSchema(res.schema);
      }
    } catch (err) {
      console.error('Failed to load schema:', err);
      setActiveSchema(null);
    } finally {
      setSchemaLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();
    fetchSchema('sandbox');
  }, []);

  useEffect(() => {
    let wasMobile = window.innerWidth < 768;
    const handleResize = () => {
      const isMobile = window.innerWidth < 768;
      if (isMobile !== wasMobile) {
        setSidebarOpen(!isMobile);
        wasMobile = isMobile;
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleConnectionChange = (connId) => {
    setActiveConnectionId(connId);
    fetchSchema(connId);
  };

  const activeConnNickname = activeConnectionId === 'sandbox' 
    ? 'Sandbox Database' 
    : connections.find(c => c.id === activeConnectionId)?.nickname || 'Connected DB';

  return (
    <div className="flex h-screen bg-background text-textPrimary overflow-hidden font-sans relative">
      
      {/* Background blur blobs */}
      <div className="absolute top-[-20%] right-[-10%] w-[40vw] h-[40vw] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[35vw] h-[35vw] bg-accent/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Mobile Sidebar Overlay Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <div 
        className={`fixed inset-y-0 left-0 md:relative md:translate-x-0 z-30 flex flex-col justify-between bg-card border-r border-white/5 transition-all duration-300 shrink-0 ${
          sidebarOpen 
            ? 'w-64 translate-x-0' 
            : 'w-20 -translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex flex-col overflow-y-auto overflow-x-hidden flex-grow">
          {/* Logo area */}
          <div className="h-16 flex items-center px-6 gap-3 border-b border-white/5">
            <div className="p-1.5 rounded-lg bg-gradient-to-tr from-primary to-accent shadow-glow flex items-center justify-center shrink-0">
              <Sparkles className="h-4.5 w-4.5 text-white" />
            </div>
            {sidebarOpen && (
              <span className="font-display font-bold text-base tracking-tight bg-gradient-to-r from-white to-textMuted bg-clip-text text-transparent">
                QueryMind <span className="text-primary font-bold text-xs">AI</span>
              </span>
            )}
          </div>

          {/* Connection quick selector */}
          <div className="p-4 border-b border-white/5">
            <div className="relative">
              <select
                value={activeConnectionId}
                onChange={(e) => handleConnectionChange(e.target.value)}
                className={`w-full bg-background border border-white/5 rounded-xl text-xs py-2 px-3 focus:outline-none focus:border-primary transition-all text-ellipsis overflow-hidden ${
                  !sidebarOpen ? 'text-center pl-1 pr-1' : ''
                }`}
              >
                <option value="sandbox">Sandbox DB</option>
                {connections.map(c => (
                  <option key={c.id} value={c.id}>{c.nickname}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 flex flex-col gap-1.5">
            {[
              { id: 'home', label: 'Home Overview', icon: CheckCircle },
              { id: 'chat', label: 'AI Copilot Chat', icon: MessageSquare },
              { id: 'workspace', label: 'SQL Workbench', icon: Terminal },
              { id: 'databases', label: 'Connect DB', icon: Database },
              { id: 'schema', label: 'Schema Explorer', icon: Eye },
              { id: 'saved', label: 'Saved Queries', icon: FolderHeart },
              { id: 'history', label: 'Query History', icon: History },
              { id: 'dashboards', label: 'AI Dashboards', icon: BarChart3 },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (window.innerWidth < 768) {
                      setSidebarOpen(false);
                    }
                  }}
                  className={`w-full h-10 rounded-xl flex items-center gap-3 px-3.5 text-xs font-semibold tracking-wide transition-all ${
                    isActive 
                      ? 'bg-primary/10 border border-primary/20 text-primary-light shadow-[0_0_15px_rgba(124,58,237,0.08)]' 
                      : 'hover:bg-white/5 text-textMuted hover:text-white border border-transparent'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {sidebarOpen && <span>{tab.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Area */}
        <div className="p-4 border-t border-white/5 flex flex-col gap-2 bg-card/60">
          {sidebarOpen && (
            <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl border border-white/5 bg-background/40">
              <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center font-bold text-[10px] text-primary-light uppercase border border-primary/10">
                {user?.name ? user.name.substring(0, 2) : 'US'}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-[10px] font-bold truncate text-white">{user?.name || 'User'}</p>
                <p className="text-[9px] text-textMuted truncate">{user?.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="w-full h-10 rounded-xl hover:bg-danger/10 hover:text-danger text-textMuted border border-transparent flex items-center gap-3 px-3.5 text-xs font-semibold transition-all"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </div>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col overflow-hidden bg-background relative z-10">
        
        {/* Workspace Header */}
        <header className="h-16 border-b border-white/5 bg-card/10 backdrop-blur-md px-4 md:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-lg bg-card border border-white/5 hover:border-white/10 text-textMuted hover:text-white"
            >
              {sidebarOpen ? <ChevronRight className="h-4 w-4 rotate-180" /> : <ChevronRight className="h-4 w-4" />}
            </button>
            <span className="text-sm font-semibold uppercase tracking-wider text-textMuted bg-white/5 px-2.5 py-1 rounded-md border border-white/5">
              {activeTab}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-xs text-textMuted font-mono flex items-center gap-1.5 bg-card/60 border border-white/5 px-3 py-1.5 rounded-xl">
              <span className={`h-1.5 w-1.5 rounded-full ${schemaLoading ? 'bg-warning animate-pulse' : 'bg-success'}`} />
              <span className="truncate max-w-[120px]">{activeConnNickname}</span>
            </div>
          </div>
        </header>

        {/* Dynamic Panels Routing */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 relative">
          {activeTab === 'home' && <HomeOverview activeSchema={activeSchema} setTab={setActiveTab} />}
          {activeTab === 'chat' && <AICopilotChat connectionId={activeConnectionId} schema={activeSchema} />}
          {activeTab === 'workspace' && <SQLWorkspace connectionId={activeConnectionId} schema={activeSchema} />}
          {activeTab === 'databases' && <DatabaseConnections onConnectionsChanged={fetchConnections} />}
          {activeTab === 'schema' && <SchemaExplorerView schema={activeSchema} loading={schemaLoading} />}
          {activeTab === 'saved' && <SavedQueriesView connectionId={activeConnectionId} />}
          {activeTab === 'history' && <QueryHistoryView connectionId={activeConnectionId} />}
          {activeTab === 'dashboards' && <AIDashboardsView connectionId={activeConnectionId} schema={activeSchema} />}
          {activeTab === 'settings' && <SettingsView updateProfile={updateProfile} deleteAccount={deleteAccount} />}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   SUB-PANEL COMPONENT: HOME OVERVIEW
   ========================================================================= */
function HomeOverview({ activeSchema, setTab }) {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn text-left">
      <div className="flex flex-col gap-2">
        <h1 className="font-display font-extrabold text-3xl md:text-4xl text-gradient">QueryMind Workspace</h1>
        <p className="text-sm text-textMuted">Your advanced database control center. Connect schemas, query tables in plain English, and configure analytics dashboards.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl border border-white/5 p-6 flex flex-col justify-between hover:border-primary/20 transition-all duration-300 group">
          <div className="space-y-3">
            <MessageSquare className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
            <h3 className="font-display font-bold text-lg">AI Database Chat</h3>
            <p className="text-xs text-textMuted leading-relaxed">Translate conversational prompts like "Show customers registered this week" directly into executed SQL charts.</p>
          </div>
          <button onClick={() => setTab('chat')} className="mt-6 flex items-center gap-1.5 text-xs text-primary-light hover:text-white font-semibold transition-colors">
            <span>Open Chat</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        <div className="glass-card rounded-2xl border border-white/5 p-6 flex flex-col justify-between hover:border-accent/20 transition-all duration-300 group">
          <div className="space-y-3">
            <Terminal className="h-6 w-6 text-accent group-hover:scale-110 transition-transform" />
            <h3 className="font-display font-bold text-lg">SQL Workbench</h3>
            <p className="text-xs text-textMuted leading-relaxed">Direct SQL execution container with Monaco highlights, query optimization advisories, and exportable tables.</p>
          </div>
          <button onClick={() => setTab('workspace')} className="mt-6 flex items-center gap-1.5 text-xs text-accent-light hover:text-white font-semibold transition-colors">
            <span>Open Workspace</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        <div className="glass-card rounded-2xl border border-white/5 p-6 flex flex-col justify-between hover:border-success/20 transition-all duration-300 group">
          <div className="space-y-3">
            <Eye className="h-6 w-6 text-success group-hover:scale-110 transition-transform" />
            <h3 className="font-display font-bold text-lg">Schema Explorer</h3>
            <p className="text-xs text-textMuted leading-relaxed">Map relations, check keys, tables, row counts, indexes, and visualize the schema relationships graph.</p>
          </div>
          <button onClick={() => setTab('schema')} className="mt-6 flex items-center gap-1.5 text-xs text-success hover:text-white font-semibold transition-colors">
            <span>Explore Schema</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {activeSchema && (
        <div className="glass-card rounded-2xl border border-white/5 p-6">
          <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
            <Database className="h-4 w-4 text-primary" />
            <span>Active Database Schema Statistics</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="bg-background/40 border border-white/5 rounded-xl p-3.5">
              <p className="text-textMuted text-[10px] font-bold uppercase tracking-wider">Total Tables</p>
              <p className="text-2xl font-extrabold font-display text-white mt-1">{activeSchema.tables?.length || 0}</p>
            </div>
            <div className="bg-background/40 border border-white/5 rounded-xl p-3.5">
              <p className="text-textMuted text-[10px] font-bold uppercase tracking-wider">Indexed Fields</p>
              <p className="text-2xl font-extrabold font-display text-white mt-1">
                {activeSchema.tables?.reduce((sum, t) => sum + (t.indexes?.length || 0), 0) || 0}
              </p>
            </div>
            <div className="bg-background/40 border border-white/5 rounded-xl p-3.5">
              <p className="text-textMuted text-[10px] font-bold uppercase tracking-wider">Foreign Keys</p>
              <p className="text-2xl font-extrabold font-display text-white mt-1">
                {activeSchema.tables?.reduce((sum, t) => sum + (t.foreignKeys?.length || 0), 0) || 0}
              </p>
            </div>
            <div className="bg-background/40 border border-white/5 rounded-xl p-3.5">
              <p className="text-textMuted text-[10px] font-bold uppercase tracking-wider">Total Est. Rows</p>
              <p className="text-2xl font-extrabold font-display text-white mt-1">
                {activeSchema.tables?.reduce((sum, t) => sum + (t.rowCount || 0), 0) || 0}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   SUB-PANEL COMPONENT: AI COPILOT CHAT (ChatGPT layout)
   ========================================================================= */
function AICopilotChat({ connectionId, schema }) {
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [inputText, setInputText] = useState('');
  
  // Loading step tracking
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');

  const chatEndRef = useRef(null);

  // Suggestions
  const mockSuggestions = [
    "Show monthly e-commerce revenue",
    "Show our top 5 products by pricing",
    "List customers and check reviews counts",
    "Compare orders completed vs cancelled"
  ];

  const scrollToEnd = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const res = await ApiClient.get('/queries/sessions');
      if (res.success) {
        setSessions(res.sessions);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadMessages = async (sid) => {
    try {
      const res = await ApiClient.get(`/queries/sessions/${sid}/messages`);
      if (res.success) {
        setMessages(res.messages);
        setActiveSessionId(sid);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startNewSession = () => {
    setActiveSessionId(null);
    setMessages([]);
  };

  const deleteSession = async (sid, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this session?')) return;
    try {
      await ApiClient.delete(`/queries/sessions/${sid}`);
      loadSessions();
      if (activeSessionId === sid) {
        startNewSession();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Run the progressive loaders
  const runProgressiveLoaders = (onFinish) => {
    const steps = [
      'Thinking...',
      'Reading Schema snapshot...',
      'Understanding relationships...',
      'Generating SQL query...',
      'Validating SQL query safety...',
      'Executing Query...',
      'Preparing visual charts...',
      'Generating analytical business insights...'
    ];

    let current = 0;
    setLoadingStep(steps[0]);
    
    const interval = setInterval(() => {
      current++;
      if (current < steps.length) {
        setLoadingStep(steps[current]);
      } else {
        clearInterval(interval);
        onFinish();
      }
    }, 450);

    return interval;
  };

  const handleSendMessage = async (text) => {
    const promptText = text || inputText;
    if (!promptText.trim()) return;

    setInputText('');
    setErrorMsg('');
    setLoading(true);

    // Optimistically push user prompt
    setMessages(prev => [...prev, { role: 'user', content: promptText }]);
    setTimeout(scrollToEnd, 50);

    let apiResponse = null;
    let apiError = null;

    // Run the API call in parallel with simulation
    const callApi = async () => {
      try {
        const res = await ApiClient.post('/queries/generate', {
          prompt: promptText,
          connectionId,
          sessionId: activeSessionId
        });
        apiResponse = res;
      } catch (err) {
        apiError = err;
      }
    };

    callApi();

    runProgressiveLoaders(async () => {
      setLoading(false);
      if (apiError) {
        setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${apiError.message}` }]);
      } else if (apiResponse && apiResponse.success) {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: apiResponse.response.explanation,
          sqlJson: apiResponse.response
        }]);
        if (!activeSessionId) {
          loadSessions();
          setActiveSessionId(apiResponse.sessionId);
        }
      }
      setTimeout(scrollToEnd, 50);
    });
  };

  const [errorMsg, setErrorMsg] = useState('');
  const [executingSqlId, setExecutingSqlId] = useState(null);
  const [execResults, setExecResults] = useState({}); // mapped by messageId or index

  const executeSql = async (sqlText, msgIdx) => {
    setExecutingSqlId(msgIdx);
    try {
      const res = await ApiClient.post('/queries/execute', {
        sql: sqlText,
        connectionId,
        prompt: messages[msgIdx - 1]?.content || 'AI generated SQL'
      });
      if (res.success) {
        setExecResults(prev => ({
          ...prev,
          [msgIdx]: res
        }));
      }
    } catch (err) {
      console.error(err);
      alert(err.message || 'Execution failed.');
    } finally {
      setExecutingSqlId(null);
    }
  };

  return (
    <div className="flex h-[calc(100vh-10rem)] border border-white/5 rounded-2xl overflow-hidden glass-card">
      {/* Session list sidebar */}
      <div className="w-60 border-r border-white/5 bg-card/20 flex flex-col justify-between hidden md:flex shrink-0">
        <div className="p-4 flex flex-col overflow-y-auto flex-1 gap-2">
          <button 
            onClick={startNewSession}
            className="w-full py-2 px-3 border border-white/5 hover:border-white/10 bg-background/50 hover:bg-background rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all"
          >
            <Plus className="h-3.5 w-3.5 text-primary" />
            <span>New Chat Session</span>
          </button>
          
          <div className="mt-4 space-y-1">
            <p className="text-[10px] font-bold text-textMuted uppercase px-2 mb-2">History Sessions</p>
            {sessions.map(s => (
              <div
                key={s.id}
                onClick={() => loadMessages(s.id)}
                className={`group w-full py-2 px-3 rounded-lg text-left text-xs cursor-pointer truncate flex items-center justify-between transition-all ${
                  activeSessionId === s.id ? 'bg-primary/10 text-primary-light font-medium' : 'hover:bg-white/5 text-textMuted hover:text-white'
                }`}
              >
                <span className="truncate flex-1">{s.title}</span>
                <Trash2 
                  className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 hover:text-danger shrink-0 transition-opacity ml-2" 
                  onClick={(e) => deleteSession(s.id, e)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main chat window */}
      <div className="flex-1 flex flex-col bg-background/20 relative justify-between overflow-hidden">
        {/* Messages scrollpane */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col">
          {messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center max-w-lg mx-auto py-12 space-y-6">
              <div className="p-3 bg-gradient-to-tr from-primary to-accent rounded-2xl shadow-glow">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg mb-2">Talk to your schema</h3>
                <p className="text-xs text-textMuted leading-relaxed">Ask business intelligence questions. The copilot automatically drafts read-only queries, suggests charts, and highlights key analytic insights.</p>
              </div>

              {/* Suggestions row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mt-4">
                {mockSuggestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(s)}
                    className="p-3 border border-white/5 hover:border-primary/20 bg-card/40 rounded-xl text-left text-xs text-textMuted hover:text-white transition-all font-medium"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, idx) => {
              const isUser = m.role === 'user';
              return (
                <div key={idx} className={`flex gap-4 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto text-left'}`}>
                  <div className={`h-8 w-8 rounded-full shrink-0 border flex items-center justify-center font-bold text-[10px] ${
                    isUser 
                      ? 'bg-primary/20 border-primary/30 text-primary-light' 
                      : 'bg-gradient-to-tr from-primary to-accent border-transparent text-white'
                  }`}>
                    {isUser ? 'U' : 'QM'}
                  </div>
                  
                  <div className={`rounded-2xl px-5 py-4 text-xs leading-relaxed max-w-full ${
                    isUser 
                      ? 'bg-primary/10 border border-primary/20 text-white rounded-tr-none' 
                      : 'bg-card/75 border border-white/5 text-textMuted rounded-tl-none shadow-glass flex flex-col gap-4'
                  }`}>
                    {/* Plain Text content */}
                    <div>{m.content}</div>

                    {/* AI Structured Content (SQL details, charts) */}
                    {m.sqlJson && (
                      <div className="space-y-4 pt-2 border-t border-white/5 font-sans">
                        {m.sqlJson.success !== false && m.sqlJson.sql ? (
                          <>
                            <div className="flex items-center justify-between text-[10px] text-textMuted font-mono">
                              <span className="text-primary-light font-bold">GENERATED SQL QUERY</span>
                              <div className="flex gap-2">
                                <button 
                                  onClick={() => navigator.clipboard.writeText(m.sqlJson.sql)}
                                  className="hover:text-white flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded border border-white/5"
                                >
                                  <Copy className="h-3 w-3" />
                                  <span>Copy</span>
                                </button>
                              </div>
                            </div>

                            {/* Monaco code simulation pane */}
                            <pre className="p-3 bg-background border border-white/5 rounded-xl text-xs font-mono text-primary-light overflow-x-auto selection:bg-primary/30">
                              {m.sqlJson.sql}
                            </pre>

                            {/* Execute Action */}
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => executeSql(m.sqlJson.sql, idx)}
                                disabled={executingSqlId === idx}
                                className="px-4 py-2 bg-gradient-to-r from-primary to-accent hover:opacity-90 font-semibold text-white rounded-lg flex items-center gap-1.5 transition-all text-xs shadow-glow"
                              >
                                {executingSqlId === idx ? (
                                  <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    <span>Running Query...</span>
                                  </>
                                ) : (
                                  <>
                                    <Play className="h-3.5 w-3.5 fill-current" />
                                    <span>Execute & Render Chart</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="p-4 rounded-xl bg-warning/10 border border-warning/25 flex gap-3 text-warning text-xs font-semibold">
                            <ShieldAlert className="h-5 w-5 shrink-0" />
                            <div className="space-y-1 text-left">
                              <p className="font-bold">Could not generate query</p>
                              {m.sqlJson.warnings && m.sqlJson.warnings.length > 0 ? (
                                <ul className="list-disc list-inside space-y-1 font-sans font-light text-[11px] leading-relaxed">
                                  {m.sqlJson.warnings.map((w, wIdx) => <li key={wIdx}>{w}</li>)}
                                </ul>
                              ) : (
                                <p className="font-sans font-light text-[11px] leading-relaxed">The schema does not contain matching tables or parameters for your request. Try asking about Customers, Products, Categories, Orders, or Reviews.</p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Render Execution Results Grid & ECharts */}
                        {execResults[idx] && (
                          <div className="space-y-4 pt-4 border-t border-white/5">
                            <div className="flex justify-between items-center text-[10px] text-textMuted font-mono">
                              <span>Success • {execResults[idx].count} rows returned</span>
                              <span>Time: {execResults[idx].executionTime.toFixed(1)} ms</span>
                            </div>

                            {/* Chart component */}
                            {m.sqlJson.chart && m.sqlJson.chart.type !== 'table' && execResults[idx].rows.length > 0 && (
                              <div className="h-48 bg-background border border-white/5 rounded-xl p-3">
                                <EChartContainer 
                                  chartConfig={m.sqlJson.chart} 
                                  rows={execResults[idx].rows} 
                                />
                              </div>
                            )}

                            {/* Data grid */}
                            <div className="border border-white/5 rounded-xl overflow-hidden max-h-36 overflow-y-auto">
                              <table className="w-full text-left text-[11px] border-collapse bg-background/50">
                                <thead className="bg-card sticky top-0 border-b border-white/5 font-mono text-[10px] text-textMuted">
                                  <tr>
                                    {execResults[idx].fields.map((f, i) => (
                                      <th key={i} className="p-2 border-r border-white/5">{f.name}</th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {execResults[idx].rows.slice(0, 10).map((row, rIdx) => (
                                    <tr key={rIdx} className="border-b border-white/5 hover:bg-white/5 font-mono">
                                      {execResults[idx].fields.map((f, fIdx) => {
                                        const cellVal = typeof row === 'object' && row !== null ? row[f.name] : row[fIdx];
                                        return (
                                          <td key={fIdx} className="p-2 border-r border-white/5 truncate max-w-[120px]">
                                            {cellVal !== null && cellVal !== undefined ? String(cellVal) : 'NULL'}
                                          </td>
                                        );
                                      })}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                              {execResults[idx].rows.length > 10 && (
                                <div className="p-1.5 text-center text-[10px] text-textMuted border-t border-white/5">
                                  Showing top 10 records. Use SQL Workbench for full dataset.
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* AI progressive loading simulation */}
          {loading && (
            <div className="flex gap-4 mr-auto text-left max-w-xl animate-pulse">
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-bold text-xs text-white">QM</div>
              <div className="rounded-2xl px-5 py-4 bg-card/50 border border-white/5 text-textMuted rounded-tl-none shadow-glass flex items-center gap-3">
                <Loader2 className="h-4.5 w-4.5 animate-spin text-primary-light" />
                <span className="text-xs font-mono">{loadingStep}</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input panel */}
        <div className="p-4 border-t border-white/5 bg-card/30">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              disabled={loading}
              className="flex-1 px-4 py-3 rounded-xl bg-background border border-white/5 focus:outline-none focus:border-primary text-xs font-medium text-white transition-all"
              placeholder="Ask anything about your database in natural language..."
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={loading}
              className="px-5 py-3 bg-gradient-to-r from-primary to-accent hover:opacity-90 font-bold text-white rounded-xl flex items-center gap-1.5 transition-all text-xs shadow-glow"
            >
              <span>Ask AI</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   UTILITY COMPONENT: ECharts visual renderer
   ========================================================================= */
function EChartContainer({ chartConfig, rows }) {
  if (!rows || rows.length === 0) return null;

  // Extract xAxis categories and yAxis values
  const xKey = chartConfig.xAxis;
  const yKey = chartConfig.yAxis;

  let categories = [];
  let values = [];

  rows.forEach((row, idx) => {
    // SQLite queries might return objects or arrays depending on driver
    let catVal = '';
    let numVal = 0;

    if (typeof row === 'object' && row !== null) {
      catVal = row[xKey] || row[Object.keys(row)[0]] || `Row ${idx + 1}`;
      numVal = parseFloat(row[yKey] || row[Object.keys(row)[1]] || 0);
    } else {
      catVal = row[0] || `Row ${idx + 1}`;
      numVal = parseFloat(row[1] || 0);
    }

    categories.push(catVal);
    values.push(numVal);
  });

  const getOption = () => {
    const isPie = chartConfig.type === 'pie';
    
    if (isPie) {
      const pieData = categories.map((cat, i) => ({
        name: String(cat),
        value: values[i]
      }));

      return {
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        series: [
          {
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 6,
              borderColor: '#111113',
              borderWidth: 2
            },
            label: { show: true, color: '#A1A1AA', fontSize: 10 },
            labelLine: { lineStyle: { color: '#333' } },
            data: pieData
          }
        ]
      };
    }

    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        data: categories,
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
        axisLabel: { color: '#A1A1AA', fontSize: 9 }
      },
      yAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.03)' } },
        axisLabel: { color: '#A1A1AA', fontSize: 9 }
      },
      series: [
        {
          data: values,
          type: chartConfig.type === 'line' ? 'line' : chartConfig.type === 'area' ? 'line' : 'bar',
          areaStyle: chartConfig.type === 'area' ? {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(124, 58, 237, 0.4)' },
                { offset: 1, color: 'rgba(124, 58, 237, 0.01)' }
              ]
            }
          } : undefined,
          itemStyle: {
            color: chartConfig.type === 'line' ? '#A855F7' : '#7C3AED',
            borderRadius: chartConfig.type === 'bar' ? [4, 4, 0, 0] : 0
          },
          smooth: true
        }
      ]
    };
  };

  return <ReactECharts option={getOption()} style={{ height: '100%', width: '100%' }} theme="dark" />;
}

/* =========================================================================
   SUB-PANEL COMPONENT: SQL WORKSPACE (Workbench & Monaco Editor)
   ========================================================================= */
function SQLWorkspace({ connectionId, schema }) {
  const [sqlText, setSqlText] = useState('SELECT * FROM Customers LIMIT 5;');
  const [executing, setExecuting] = useState(false);
  const [results, setResults] = useState(null);
  
  // Custom queries meta
  const [saveName, setSaveName] = useState('');
  const [saveFolder, setSaveFolder] = useState('General');
  const [saveTags, setSaveTags] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const executeQuery = async () => {
    setExecuting(true);
    setResults(null);
    try {
      const res = await ApiClient.post('/queries/execute', {
        sql: sqlText,
        connectionId
      });
      setResults(res);
    } catch (err) {
      console.error(err);
      setResults({ success: false, error: err.message });
    } finally {
      setExecuting(false);
    }
  };

  const handleSaveQuery = async () => {
    if (!saveName) {
      alert('Please enter a query name.');
      return;
    }
    setIsSaving(true);
    try {
      const res = await ApiClient.post('/saved', {
        name: saveName,
        sql: sqlText,
        folder: saveFolder,
        tags: saveTags,
        connectionId
      });
      if (res.success) {
        alert('Query saved successfully!');
        setSaveName('');
      }
    } catch (err) {
      alert(err.message || 'Failed to save query');
    } finally {
      setIsSaving(false);
    }
  };

  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [analyzingMode, setAnalyzingMode] = useState(null); // 'explain' or 'optimize'

  const requestAiAnalysis = async (mode) => {
    setAnalyzingMode(mode);
    setAiAnalysis(null);
    try {
      const endpoint = mode === 'explain' ? '/queries/explain' : '/queries/optimize';
      const res = await ApiClient.post(endpoint, { sql: sqlText, connectionId });
      if (res.success) {
        setAiAnalysis(res[mode === 'explain' ? 'explanation' : 'optimization']);
      }
    } catch (err) {
      console.error(err);
      setAiAnalysis({ error: err.message });
    } finally {
      setAnalyzingMode(null);
    }
  };

  const exportResults = (format) => {
    if (!results || !results.rows || results.rows.length === 0) return;
    
    if (format === 'json') {
      const jsonStr = JSON.stringify(results.rows, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `query_result_${Date.now()}.json`;
      a.click();
    } else if (format === 'csv') {
      const headers = results.fields.map(f => f.name).join(',');
      const rows = results.rows.map(row => {
        return results.fields.map(f => {
          const val = typeof row === 'object' && row !== null ? row[f.name] : row[results.fields.indexOf(f)];
          return `"${String(val || '').replace(/"/g, '""')}"`;
        }).join(',');
      });
      const csvContent = [headers, ...rows].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `query_result_${Date.now()}.csv`;
      a.click();
    } else {
      alert('Excel and PDF exports are available in the Premium/Pro tiers!');
    }
  };

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      <div className="flex flex-col gap-1">
        <h1 className="font-display font-bold text-2xl text-white">SQL Workspace</h1>
        <p className="text-xs text-textMuted">Draft complex statements directly. Every command runs against our safety pipeline.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Editor Box */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-white/5 overflow-hidden bg-card/30 p-2">
            <div className="h-8 flex items-center justify-between px-3 border-b border-white/5 bg-card/60 rounded-t-xl mb-2">
              <span className="text-[10px] font-mono text-textMuted">Monaco SQL Workbench</span>
              <div className="flex gap-2">
                <button 
                  onClick={() => requestAiAnalysis('explain')}
                  className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[9px] font-semibold text-textMuted hover:text-white border border-white/5 transition-all"
                >
                  Explain
                </button>
                <button 
                  onClick={() => requestAiAnalysis('optimize')}
                  className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[9px] font-semibold text-textMuted hover:text-white border border-white/5 transition-all"
                >
                  Optimize
                </button>
              </div>
            </div>
            
            <div className="h-60 rounded-xl overflow-hidden border border-white/5">
              <Editor
                height="100%"
                defaultLanguage="sql"
                theme="vs-dark"
                value={sqlText}
                onChange={(val) => setSqlText(val || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 12,
                  fontFamily: 'Fira Code, Monaco, Courier New, monospace',
                  background: '#111113'
                }}
              />
            </div>
            
            <div className="flex justify-between items-center mt-3 px-1">
              <button
                onClick={executeQuery}
                disabled={executing}
                className="px-5 py-2.5 bg-gradient-to-r from-primary to-accent hover:opacity-90 font-semibold text-white rounded-xl flex items-center gap-1.5 transition-all text-xs shadow-glow"
              >
                {executing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Running...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Run Query</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Query Results Box */}
          {results && (
            <div className="glass-card rounded-2xl border border-white/5 p-6 space-y-4">
              {results.success === false ? (
                <div className="p-4 rounded-xl bg-danger/10 border border-danger/25 flex gap-3 text-danger text-xs font-semibold">
                  <ShieldAlert className="h-5 w-5 shrink-0" />
                  <div className="space-y-1">
                    <p className="font-bold">Security Violation or Syntax Error</p>
                    <p className="font-mono font-light text-[11px] leading-relaxed">{results.error}</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center text-[10px] text-textMuted font-mono">
                    <span className="font-bold text-success">EXECUTION COMPLETED</span>
                    <div className="flex gap-2.5">
                      <span>Rows: {results.count}</span>
                      <span>Time: {results.executionTime.toFixed(1)} ms</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button 
                      onClick={() => exportResults('csv')}
                      className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-semibold flex items-center gap-1 border border-white/5 transition-all text-textMuted hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export CSV</span>
                    </button>
                    <button 
                      onClick={() => exportResults('json')}
                      className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-semibold flex items-center gap-1 border border-white/5 transition-all text-textMuted hover:text-white"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                      <span>Export JSON</span>
                    </button>
                  </div>

                  {/* Resizable responsive grid */}
                  <div className="border border-white/5 rounded-xl overflow-hidden max-h-72 overflow-y-auto">
                    <table className="w-full text-left text-[11px] border-collapse bg-background/30">
                      <thead className="bg-card sticky top-0 border-b border-white/5 font-mono text-[10px] text-textMuted">
                        <tr>
                          {results.fields.map((f, i) => (
                            <th key={i} className="p-2.5 border-r border-white/5 truncate max-w-[150px]">{f.name}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {results.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="border-b border-white/5 hover:bg-white/5 font-mono">
                            {results.fields.map((f, fIdx) => {
                              const cellVal = typeof row === 'object' && row !== null ? row[f.name] : row[fIdx];
                              return (
                                <td key={fIdx} className="p-2.5 border-r border-white/5 truncate max-w-[150px]">
                                  {cellVal !== null && cellVal !== undefined ? String(cellVal) : 'NULL'}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right Pane (Save Config, AI Explanations/Optimizations panel) */}
        <div className="space-y-6">
          {/* Save panel */}
          <div className="glass-card rounded-2xl border border-white/5 p-6 space-y-4">
            <h3 className="font-display font-bold text-sm">Save Statement</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">Query Name</label>
                <input
                  type="text"
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
                  placeholder="Enter saved query name (e.g., Monthly Revenues)"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">Folder</label>
                <input
                  type="text"
                  value={saveFolder}
                  onChange={(e) => setSaveFolder(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
                  placeholder="Enter folder grouping name (e.g., Sales Analytics)"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">Tags (comma separated)</label>
                <input
                  type="text"
                  value={saveTags}
                  onChange={(e) => setSaveTags(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
                  placeholder="Enter comma-separated tags (e.g., sales, monthly)"
                />
              </div>
              <button
                onClick={handleSaveQuery}
                disabled={isSaving}
                className="w-full py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold border border-white/5 transition-all text-textMuted hover:text-white"
              >
                {isSaving ? 'Saving...' : 'Save Query'}
              </button>
            </div>
          </div>

          {/* AI explainer panel */}
          {(analyzingMode || aiAnalysis) && (
            <div className="glass-card rounded-2xl border border-primary/20 p-6 space-y-4 shadow-[0_0_20px_rgba(124,58,237,0.05)]">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-sm flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                  <span>AI Analyst Assistant</span>
                </h3>
              </div>
              
              {analyzingMode ? (
                <div className="flex flex-col items-center gap-2 py-6 text-primary">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span className="text-[10px] text-textMuted">Analyzing SQL statement...</span>
                </div>
              ) : (
                <div className="text-xs text-textMuted space-y-3 leading-relaxed">
                  {aiAnalysis.error ? (
                    <div className="text-danger">{aiAnalysis.error}</div>
                  ) : typeof aiAnalysis === 'string' ? (
                    <div className="whitespace-pre-line">{aiAnalysis}</div>
                  ) : (
                    // Object structure response (Explain / Optimize)
                    <div className="space-y-4">
                      {aiAnalysis.purpose && (
                        <div className="space-y-1">
                          <p className="font-bold text-white text-[11px] uppercase tracking-wider font-mono">Purpose</p>
                          <p>{aiAnalysis.purpose}</p>
                        </div>
                      )}
                      {aiAnalysis.logic && (
                        <div className="space-y-1">
                          <p className="font-bold text-white text-[11px] uppercase tracking-wider font-mono">Logic Flow</p>
                          <p>{aiAnalysis.logic}</p>
                        </div>
                      )}
                      {aiAnalysis.optimizedSql && (
                        <div className="space-y-2">
                          <p className="font-bold text-white text-[11px] uppercase tracking-wider font-mono">Optimized SQL</p>
                          <pre className="p-2.5 bg-background border border-white/5 rounded-lg text-[10px] font-mono text-primary-light overflow-x-auto">
                            {aiAnalysis.optimizedSql}
                          </pre>
                        </div>
                      )}
                      {aiAnalysis.suggestions && (
                        <div className="space-y-2">
                          <p className="font-bold text-white text-[11px] uppercase tracking-wider font-mono">Performance Tips</p>
                          <ul className="list-disc list-inside space-y-1">
                            {Object.entries(aiAnalysis.suggestions).map(([key, val]) => (
                              <li key={key} className="truncate">
                                <span className="font-semibold text-white capitalize">{key}:</span> {Array.isArray(val) ? val.join(', ') : String(val)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   SUB-PANEL COMPONENT: DATABASE CONNECTION MANAGER
   ========================================================================= */
function DatabaseConnections({ onConnectionsChanged }) {
  const [conns, setConns] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form State
  const [nickname, setNickname] = useState('');
  const [type, setType] = useState('postgres');
  const [host, setHost] = useState('');
  const [port, setPort] = useState('5432');
  const [database, setDatabase] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [ssl, setSsl] = useState(false);

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = async () => {
    try {
      const res = await ApiClient.get('/databases');
      if (res.success) {
        setConns(res.connections);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await ApiClient.post('/databases/test', {
        type, host, port: parseInt(port), database, username, password, ssl
      });
      setTestResult({ success: true, message: res.message });
    } catch (err) {
      setTestResult({ success: false, message: err.message });
    } finally {
      setTesting(false);
    }
  };

  const handleSaveConnection = async (e) => {
    e.preventDefault();
    setLoading(true);
    setTestResult(null);
    try {
      const res = await ApiClient.post('/databases', {
        nickname, type, host, port: parseInt(port), database, username, password, ssl
      });
      if (res.success) {
        alert('Connection verified, saved, and schema scanned successfully!');
        setNickname('');
        setHost('');
        setDatabase('');
        setUsername('');
        setPassword('');
        loadConnections();
        onConnectionsChanged();
      }
    } catch (err) {
      alert(err.message || 'Failed to save connection.');
    } finally {
      setLoading(false);
    }
  };

  const deleteConnection = async (id) => {
    if (!window.confirm('Are you sure you want to delete this database connection?')) return;
    try {
      const res = await ApiClient.delete(`/databases/${id}`);
      if (res.success) {
        loadConnections();
        onConnectionsChanged();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left animate-fadeIn">
      {/* Form Card */}
      <div className="lg:col-span-2 glass-card rounded-2xl border border-white/5 p-8 space-y-6">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-xl text-white">Add Connection</h2>
          <p className="text-xs text-textMuted">Connect MySQL or PostgreSQL databases. Credentials are encrypted.</p>
        </div>

        <form onSubmit={handleSaveConnection} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">Connection Nickname</label>
              <input
                type="text"
                required
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
                placeholder="Enter connection nickname (e.g., Production DB)"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">Database Type</label>
              <select
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  setPort(e.target.value === 'postgres' ? '5432' : '3306');
                }}
                className="w-full bg-background border border-white/5 rounded-xl text-xs py-2 px-3 focus:outline-none focus:border-primary text-white"
              >
                <option value="postgres">PostgreSQL</option>
                <option value="mysql">MySQL</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">Host / Endpoint</label>
              <input
                type="text"
                required
                value={host}
                onChange={(e) => setHost(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
                placeholder="Enter database hostname or IP address"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">Port</label>
              <input
                type="number"
                required
                value={port}
                onChange={(e) => setPort(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">Database Name</label>
              <input
                type="text"
                required
                value={database}
                onChange={(e) => setDatabase(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
                placeholder="Enter target database name"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
                placeholder="Enter database username"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
                placeholder="Enter database connection password"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 py-2">
            <input
              type="checkbox"
              id="ssl"
              checked={ssl}
              onChange={(e) => setSsl(e.target.checked)}
              className="accent-primary"
            />
            <label htmlFor="ssl" className="text-xs font-semibold text-textMuted cursor-pointer select-none">Require SSL Connection</label>
          </div>

          {testResult && (
            <div className={`p-3 rounded-lg border text-xs font-semibold ${
              testResult.success 
                ? 'bg-success/10 border-success/20 text-success' 
                : 'bg-danger/10 border-danger/20 text-danger'
            }`}>
              {testResult.message}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testing || loading}
              className="px-5 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold border border-white/5 transition-all text-textMuted hover:text-white"
            >
              {testing ? 'Testing...' : 'Test Connection'}
            </button>
            
            <button
              type="submit"
              disabled={loading || testing}
              className="px-5 py-2.5 bg-gradient-to-r from-primary to-accent hover:opacity-90 font-semibold text-white rounded-xl flex items-center gap-1.5 transition-all text-xs shadow-glow"
            >
              {loading ? 'Saving...' : 'Save Connection'}
            </button>
          </div>
        </form>
      </div>

      {/* List Card */}
      <div className="glass-card rounded-2xl border border-white/5 p-6 flex flex-col gap-4">
        <h3 className="font-display font-bold text-base">Saved Connections</h3>
        <div className="space-y-3 overflow-y-auto max-h-[400px] flex-grow">
          {conns.length === 0 ? (
            <p className="text-xs text-textMuted text-center py-8">No database connections configured yet.</p>
          ) : (
            conns.map(c => (
              <div 
                key={c.id} 
                className="p-3 bg-background/40 border border-white/5 rounded-xl flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-white">{c.nickname}</p>
                  <p className="text-[10px] text-textMuted mt-0.5">{c.type} • {c.host}:{c.port}</p>
                </div>
                <button 
                  onClick={() => deleteConnection(c.id)}
                  className="p-1.5 rounded-lg hover:bg-danger/10 text-textMuted hover:text-danger transition-all"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   SUB-PANEL COMPONENT: SCHEMA EXPLORER
   ========================================================================= */
function SchemaExplorerView({ schema, loading }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTable, setExpandedTable] = useState(null);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-primary gap-2">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="text-xs text-textMuted">Scanning database catalog metadata...</span>
      </div>
    );
  }

  if (!schema || !schema.tables || schema.tables.length === 0) {
    return (
      <div className="text-center py-20 glass-card rounded-2xl border border-white/5 max-w-lg mx-auto">
        <Database className="h-8 w-8 text-textMuted mx-auto mb-4" />
        <h3 className="font-display font-bold text-lg mb-2">No schema snapshot found</h3>
        <p className="text-xs text-textMuted px-6">Click refresh schema or ensure your connection details are configured and online.</p>
      </div>
    );
  }

  const filteredTables = schema.tables.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display font-bold text-2xl text-white">Schema Explorer</h1>
          <p className="text-xs text-textMuted">Discovered catalog elements. Inspect indices, keys, data types, and statistics.</p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-textMuted">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
            placeholder="Filter schema tables by name..."
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Accordion Tree list */}
        <div className="lg:col-span-2 space-y-3">
          {filteredTables.map((t, idx) => {
            const isOpen = expandedTable === idx;
            return (
              <div key={idx} className="glass-card rounded-xl border border-white/5 overflow-hidden transition-all">
                <button
                  onClick={() => setExpandedTable(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-white/5"
                >
                  <div className="flex items-center gap-3">
                    <Database className="h-4.5 w-4.5 text-primary-light" />
                    <div>
                      <span className="font-bold text-sm text-white">{t.name}</span>
                      <span className="text-[10px] text-textMuted ml-3 font-mono">Row count: {t.rowCount}</span>
                    </div>
                  </div>
                  {isOpen ? <ChevronDown className="h-4 w-4 text-textMuted" /> : <ChevronRight className="h-4 w-4 text-textMuted" />}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-3 border-t border-white/5 bg-background/20 space-y-4">
                    {/* Columns table */}
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-textMuted uppercase tracking-wider">Columns</p>
                      <div className="border border-white/5 rounded-lg overflow-hidden">
                        <table className="w-full text-left text-[11px] border-collapse bg-background/30">
                          <thead className="bg-card/60 text-textMuted font-mono text-[9px]">
                            <tr>
                              <th className="p-2">Name</th>
                              <th className="p-2">Type</th>
                              <th className="p-2">Properties</th>
                              <th className="p-2">Default</th>
                            </tr>
                          </thead>
                          <tbody>
                            {t.columns.map((c, cIdx) => (
                              <tr key={cIdx} className="border-b border-white/5 hover:bg-white/5 font-mono">
                                <td className="p-2 font-bold text-white">{c.name}</td>
                                <td className="p-2 text-primary-light">{c.type}</td>
                                <td className="p-2">
                                  <div className="flex gap-1">
                                    {c.isPrimaryKey && <span className="px-1.5 py-0.5 rounded bg-primary/15 text-primary-light text-[9px] font-bold">PK</span>}
                                    {c.isNullable ? <span className="px-1.5 py-0.5 rounded bg-white/5 text-textMuted text-[9px]">NULL</span> : <span className="px-1.5 py-0.5 rounded bg-danger/10 text-danger text-[9px]">NOT NULL</span>}
                                  </div>
                                </td>
                                <td className="p-2 text-textMuted">{c.defaultValue || 'NULL'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Relations */}
                    {t.foreignKeys && t.foreignKeys.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[10px] font-bold text-textMuted uppercase tracking-wider">Relationships (Foreign Keys)</p>
                        <div className="space-y-1.5 text-xs text-textMuted">
                          {t.foreignKeys.map((fk, fkIdx) => (
                            <div key={fkIdx} className="flex items-center gap-1.5 font-mono">
                              <span className="text-white font-bold">{fk.column}</span>
                              <ChevronRight className="h-3.5 w-3.5 text-primary" />
                              <span className="text-primary-light">{fk.referencedTable}.{fk.referencedColumn}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Graphical ER link list */}
        <div className="glass-card rounded-2xl border border-white/5 p-6 space-y-4">
          <h3 className="font-display font-bold text-base flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-primary" />
            <span>Relationship Graph Map</span>
          </h3>
          <p className="text-xs text-textMuted leading-relaxed">Structural mappings based on active foreign keys database links.</p>
          
          <div className="border border-white/5 rounded-xl bg-background/50 p-4 space-y-4 min-h-[300px] flex flex-col justify-center">
            {/* Visual Node Links representation */}
            <div className="flex flex-col gap-4 text-xs font-mono">
              {schema.tables.some(table => table.foreignKeys && table.foreignKeys.length > 0) ? (
                schema.tables.map((table, tIdx) => {
                  if (!table.foreignKeys || table.foreignKeys.length === 0) return null;
                  return (
                    <div key={tIdx} className="p-3 bg-card border border-white/5 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-primary" />
                        <span className="text-white font-bold">{table.name}</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-primary animate-pulse" />
                      <div className="text-right">
                        {table.foreignKeys.map((fk, fkIdx) => (
                          <div key={fkIdx} className="text-primary-light">
                            {fk.referencedTable}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center text-textMuted">No foreign key relations declared in this schema metadata.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   SUB-PANEL COMPONENT: SAVED QUERIES ORGANIZER
   ========================================================================= */
function SavedQueriesView({ connectionId }) {
  const [queries, setQueries] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadSaved();
  }, [search]);

  const loadSaved = async () => {
    try {
      const res = await ApiClient.get(`/saved?search=${search}`);
      if (res.success) {
        setQueries(res.queries);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteSaved = async (id) => {
    if (!window.confirm('Delete this saved query?')) return;
    try {
      const res = await ApiClient.delete(`/saved/${id}`);
      if (res.success) {
        loadSaved();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display font-bold text-2xl text-white">Saved Queries</h1>
          <p className="text-xs text-textMuted font-mono">Organize frequently used scripts, grouped by tags and folders.</p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-textMuted">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
            placeholder="Search saved queries..."
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {queries.length === 0 ? (
          <p className="text-xs text-textMuted text-center py-20 col-span-2">No saved queries match your search details.</p>
        ) : (
          queries.map(q => (
            <div key={q.id} className="glass-card rounded-2xl border border-white/5 p-6 flex flex-col justify-between hover:border-primary/20 transition-all group">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded bg-primary/10 border border-primary/20 text-primary-light text-[10px] font-bold font-mono">
                    {q.folder || 'General'}
                  </span>
                  <button 
                    onClick={() => deleteSaved(q.id)}
                    className="p-1 rounded bg-white/5 text-textMuted hover:text-danger hover:bg-danger/10 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                
                <div>
                  <h3 className="font-display font-bold text-base text-white">{q.name}</h3>
                  <p className="text-xs text-textMuted mt-1 leading-relaxed">{q.description || 'No description provided.'}</p>
                </div>

                <pre className="p-3 bg-background border border-white/5 rounded-xl text-[10px] font-mono text-primary-light overflow-x-auto truncate">
                  {q.sql}
                </pre>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   SUB-PANEL COMPONENT: QUERY HISTORY LOGS
   ========================================================================= */
function QueryHistoryView({ connectionId }) {
  const [history, setHistory] = useState([]);

  const loadHistory = async () => {
    try {
      const res = await ApiClient.get('/history');
      if (res.success) {
        setHistory(res.history);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const clearHistory = async () => {
    if (!window.confirm('Are you sure you want to clear your entire execution history?')) return;
    try {
      const res = await ApiClient.delete('/history');
      if (res.success) {
        setHistory([]);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-1">
          <h1 className="font-display font-bold text-2xl text-white">Execution History</h1>
          <p className="text-xs text-textMuted font-mono">Log of all statements generated or manually run in this workspace.</p>
        </div>
        
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="px-3.5 py-2 bg-danger/10 hover:bg-danger/20 border border-danger/25 text-danger font-semibold text-xs rounded-xl transition-all flex items-center gap-1.5"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
        {history.length === 0 ? (
          <p className="text-xs text-textMuted text-center py-20">No execution logs found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-card/60 text-textMuted font-mono text-[10px]">
                <tr className="border-b border-white/5">
                  <th className="p-4">Prompt / Source</th>
                  <th className="p-4">SQL Query</th>
                  <th className="p-4 text-center">Runtime</th>
                  <th className="p-4 text-center">Rows</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h, idx) => (
                  <tr key={idx} className="border-b border-white/5 hover:bg-white/5 font-mono">
                    <td className="p-4 font-sans text-xs truncate max-w-[150px] font-medium text-white">{h.prompt || 'Manual Run'}</td>
                    <td className="p-4 text-primary-light text-xs truncate max-w-[200px]">{h.sql}</td>
                    <td className="p-4 text-center font-bold">{h.executionTime.toFixed(1)} ms</td>
                    <td className="p-4 text-center font-bold">{h.resultCount}</td>
                    <td className="p-4 uppercase text-[10px] text-textMuted">{h.dbType}</td>
                    <td className="p-4 text-textMuted text-[10px]">{new Date(h.timestamp).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   SUB-PANEL COMPONENT: CUSTOM ANALYTICS DASHBOARDS
   ========================================================================= */
function AIDashboardsView({ connectionId, schema }) {
  const [dashboards, setDashboards] = useState([]);
  const [promptText, setPromptText] = useState('Create Sales Dashboard');
  const [loading, setLoading] = useState(false);
  const [activeDashboard, setActiveDashboard] = useState(null);

  // Widget query states
  const [widgetData, setWidgetData] = useState({}); // mapped by widgetId: { rows, fields, loading, error }

  const loadDashboards = async () => {
    try {
      const res = await ApiClient.get('/dashboards');
      if (res.success) {
        setDashboards(res.dashboards);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadDashboards();
  }, []);

  const handleGenerateDashboard = async () => {
    if (!promptText.trim()) return;
    setLoading(true);
    try {
      const res = await ApiClient.post('/queries/generate-dashboard', {
        prompt: promptText,
        connectionId
      });
      if (res.success && res.dashboard) {
        // Save to database
        const saveRes = await ApiClient.post('/dashboards', {
          name: res.dashboard.title || 'New AI Dashboard',
          widgets: res.dashboard.widgets
        });
        if (saveRes.success) {
          loadDashboards();
          setActiveDashboard(saveRes.dashboard);
          executeAllWidgets(saveRes.dashboard.widgets);
        }
      }
    } catch (err) {
      alert(err.message || 'Failed to design dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const executeAllWidgets = async (widgets) => {
    const dataMap = {};
    for (const w of widgets) {
      dataMap[w.id] = { loading: true };
      setWidgetData(prev => ({ ...prev, [w.id]: { loading: true } }));

      try {
        const res = await ApiClient.post('/queries/execute', {
          sql: w.sql,
          connectionId
        });
        dataMap[w.id] = { success: true, rows: res.rows, fields: res.fields, loading: false };
      } catch (err) {
        dataMap[w.id] = { success: false, error: err.message, loading: false };
      }

      setWidgetData(prev => ({ ...prev, [w.id]: dataMap[w.id] }));
    }
  };

  const selectDashboard = (dash) => {
    setActiveDashboard(dash);
    executeAllWidgets(dash.widgets);
  };

  const deleteDashboard = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this dashboard?')) return;
    try {
      const res = await ApiClient.delete(`/dashboards/${id}`);
      if (res.success) {
        loadDashboards();
        if (activeDashboard?.id === id) {
          setActiveDashboard(null);
        }
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      <div className="flex flex-col gap-1">
        <h1 className="font-display font-bold text-2xl text-white">AI Dashboards</h1>
        <p className="text-xs text-textMuted">Generate complete business intelligence layouts via plain conversation.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Selector Pane */}
        <div className="glass-card rounded-2xl border border-white/5 p-6 space-y-4">
          <div className="space-y-3">
            <h3 className="font-display font-bold text-sm">Dashboard Architect</h3>
            <div className="space-y-2">
              <input
                type="text"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
                placeholder="Describe the dashboard layout you want to build..."
              />
              <button
                onClick={handleGenerateDashboard}
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-primary to-accent hover:opacity-90 font-semibold text-white rounded-xl flex items-center justify-center gap-1.5 transition-all text-xs shadow-glow"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Designing Dashboard...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Generate Layout</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <hr className="border-white/5" />

          {/* List existing */}
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-textMuted uppercase px-1 tracking-wider">Your Dashboards</p>
            <div className="space-y-1.5">
              {dashboards.length === 0 ? (
                <p className="text-[10px] text-textMuted py-4 text-center">No dashboards generated yet.</p>
              ) : (
                dashboards.map(d => (
                  <div
                    key={d.id}
                    onClick={() => selectDashboard(d)}
                    className={`w-full py-2 px-3 rounded-xl flex items-center justify-between text-xs cursor-pointer truncate transition-all ${
                      activeDashboard?.id === d.id ? 'bg-primary/10 border border-primary/20 text-primary-light font-medium' : 'hover:bg-white/5 border border-transparent text-textMuted hover:text-white'
                    }`}
                  >
                    <span className="truncate flex-grow">{d.name}</span>
                    <button 
                      onClick={(e) => deleteDashboard(d.id, e)}
                      className="p-1 rounded hover:bg-danger/10 hover:text-danger text-textMuted"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Dashboard display grid */}
        <div className="lg:col-span-3">
          {activeDashboard ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="font-display font-bold text-xl text-white">{activeDashboard.name}</h2>
                <div className="text-[10px] text-textMuted font-mono">
                  Contains {activeDashboard.widgets?.length || 0} visual cards
                </div>
              </div>

              {/* Grid Layout widgets */}
              <div className="grid grid-cols-12 gap-6">
                {activeDashboard.widgets.map((w, idx) => {
                  const data = widgetData[w.id] || { loading: true };
                  
                  // Compute grid width class
                  const widthClass = w.w === 12 
                    ? 'col-span-12' 
                    : w.w === 6 
                    ? 'col-span-12 md:col-span-6' 
                    : w.w === 4 
                    ? 'col-span-12 md:col-span-4' 
                    : 'col-span-12 md:col-span-3';

                  return (
                    <div 
                      key={w.id} 
                      className={`${widthClass} glass-card rounded-2xl border border-white/5 p-5 flex flex-col justify-between min-h-[220px]`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-semibold text-xs text-white">{w.title}</span>
                        <Pin className="h-3.5 w-3.5 text-textMuted hover:text-primary transition-colors cursor-pointer" />
                      </div>

                      <div className="flex-1 flex flex-col justify-center items-center overflow-hidden">
                        {data.loading ? (
                          <div className="flex items-center gap-1.5 text-xs text-primary-light">
                            <Loader2 className="h-4.5 w-4.5 animate-spin" />
                          </div>
                        ) : data.success === false ? (
                          <div className="text-[10px] text-danger font-mono text-center px-4 leading-relaxed">{data.error}</div>
                        ) : w.type === 'kpi' && data.rows.length > 0 ? (
                          <div className="text-center">
                            {/* Fetch the first column value of the first row */}
                            <h2 className="font-display font-bold text-3xl text-gradient">
                              {w.kpiFormat === 'currency' ? '$' : ''}
                              {parseFloat(data.rows[0][Object.keys(data.rows[0])[0]] || 0).toLocaleString()}
                              {w.kpiFormat === 'percentage' ? '%' : ''}
                            </h2>
                            <p className="text-[10px] text-textMuted uppercase mt-1">Aggregated value</p>
                          </div>
                        ) : w.type === 'chart' && data.rows.length > 0 ? (
                          <div className="w-full h-32 p-1">
                            <EChartContainer 
                              chartConfig={{ type: w.chartType, xAxis: w.xAxis, yAxis: w.yAxis }} 
                              rows={data.rows} 
                            />
                          </div>
                        ) : (
                          <div className="text-xs text-textMuted">No records returned.</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-2xl border border-white/5 p-12 text-center text-textMuted min-h-[400px] flex flex-col justify-center items-center">
              <Sparkles className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-display font-bold text-lg mb-2 text-white">No Dashboard Loaded</h3>
              <p className="text-xs max-w-sm">Enter a prompt like "Create Sales Dashboard" or click on one of your saved layouts in the list to trigger automatic widget execution.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   SUB-PANEL COMPONENT: SETTINGS & PROFILE DETAILS
   ========================================================================= */
function SettingsView({ updateProfile, deleteAccount }) {
  const [name, setName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await updateProfile({ name, currentPassword, newPassword });
      if (res.success) {
        setMsg({ success: true, text: 'Profile updated successfully!' });
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch (err) {
      setMsg({ success: false, text: err.message || 'Failed to update profile.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('WARNING: Deleting your account will remove all database connections, histories, dashboards, and configurations permanently. Proceed?')) return;
    try {
      await deleteAccount();
      navigate('/auth');
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-xl mx-auto glass-card rounded-2xl border border-white/5 p-8 text-left animate-fadeIn space-y-6">
      <div className="space-y-1">
        <h2 className="font-display font-bold text-xl text-white">Settings</h2>
        <p className="text-xs text-textMuted">Update user credentials, reset passwords, or close your account.</p>
      </div>

      {msg && (
        <div className={`p-3 rounded-lg border text-xs font-semibold text-center ${
          msg.success ? 'bg-success/10 border-success/20 text-success' : 'bg-danger/10 border-danger/20 text-danger'
        }`}>
          {msg.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">New Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
            placeholder="Enter your updated full name"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">Current Password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
            placeholder="Enter current password to verify updates"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-textMuted uppercase mb-1.5">New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3 py-2 bg-background border border-white/5 rounded-xl text-xs focus:outline-none focus:border-primary text-white"
            placeholder="Enter new secure password"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-gradient-to-r from-primary to-accent hover:opacity-90 font-semibold text-white rounded-xl flex items-center gap-1.5 transition-all text-xs shadow-glow"
          >
            {loading ? 'Saving...' : 'Update Settings'}
          </button>
        </div>
      </form>

      <hr className="border-white/5" />

      <div className="space-y-3 pt-2">
        <h3 className="font-display font-bold text-sm text-danger">Danger Zone</h3>
        <p className="text-xs text-textMuted">Permanently close your QueryMind AI account. This action is irreversible.</p>
        <button
          onClick={handleDelete}
          className="px-4 py-2 border border-danger/20 bg-danger/10 hover:bg-danger/20 text-danger text-xs font-semibold rounded-xl transition-all"
        >
          Delete Account
        </button>
      </div>
    </div>
  );
}
