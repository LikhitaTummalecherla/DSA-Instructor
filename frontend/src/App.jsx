import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { javascript } from '@codemirror/lang-javascript';
import {
  Bot, LayoutDashboard, History, BookOpen, Code2, Settings, Moon, Sun,
  UserRound, Flame, GitBranch, Languages, Send, Sparkles, Plus, Trash2,
  Menu, X, GraduationCap, MessageSquare, ChevronRight
} from 'lucide-react';

const API = "https://dsa-instructor-osfe.onrender.com/api";
const topics = ['Arrays & Strings', 'Binary Search', 'Linked Lists', 'Stacks & Queues', 'Trees & Graphs', 'Dynamic Programming'];
const starters = [
  'Explain binary search with a Java dry run.',
  'How do I reverse a linked list?',
  'Explain time complexity with simple examples.',
  'Give me 5 beginner array problems.'
];

function MarkdownCode({ className, children, ...props }) {
  const [copied, setCopied] = React.useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const code = String(children).replace(/\n$/, '');

  if (!match && !code.includes('\n')) {
    return <code className={className} {...props}>{children}</code>;
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div style={{
      margin: '16px 0',
      borderRadius: '10px',
      overflow: 'hidden',
      border: '1px solid #344054'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '9px 14px',
        background: '#111827',
        color: '#cbd5e1',
        fontSize: '12px'
      }}>
        <span>{match ? match[1].toUpperCase() : 'CODE'}</span>
        <button onClick={copyCode} style={{
          background: 'transparent',
          border: '1px solid #475569',
          borderRadius: '5px',
          color: '#e2e8f0',
          padding: '4px 10px',
          cursor: 'pointer'
        }}>
          {copied ? 'Copied!' : 'Copy code'}
        </button>
      </div>

      <SyntaxHighlighter
        language={match ? match[1].toLowerCase() : 'text'}
        style={oneDark}
        showLineNumbers
        customStyle={{
          margin: 0,
          padding: '16px',
          fontSize: '13px',
          borderRadius: 0
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}


function App() {
  const [dark, setDark] = useState(true);
  const [active, setActive] = useState('Dashboard');
  const [language, setLanguage] = useState('Java');
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem('cm-history') || '[]'));
  const [solved, setSolved] = useState(() => Number(localStorage.getItem('cm-solved') || 0));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sessionTitle, setSessionTitle] = useState('New DSA session');
  const [sessionId, setSessionId] = useState(null);
  const bottomRef = useRef(null);
  const [playLanguage, setPlayLanguage] = useState('Python');

const [code, setCode] = useState(
  'print("Hello, Code Mentor AI!")'
);

const [output, setOutput] = useState('');
const [running, setRunning] = useState(false);

  useEffect(() => { localStorage.setItem('cm-history', JSON.stringify(history)); }, [history]);
  useEffect(() => { localStorage.setItem('cm-solved', String(solved)); }, [solved]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  const nav = [
    { label: 'Dashboard', icon: LayoutDashboard },
    { label: 'History', icon: History },
    { label: 'Tutorials', icon: BookOpen },
    { label: 'Playground', icon: Code2 },
    { label: 'Settings', icon: Settings },
  ];

  const startNew = () => {
  setMessages([]);
  setQuestion('');
  setError('');
  setSessionTitle('New DSA session');
  setSessionId(null);
  setActive('Dashboard');
};
  
const ask = async (text = question) => {
  const clean = text.trim();

  if (!clean || loading) return;

  const userMsg = { role: 'user', content: clean };
  const prior = messages;

  setMessages([...prior, userMsg]);
  setQuestion('');
  setError('');
  setLoading(true);

  if (sessionTitle === 'New DSA session') {
    setSessionTitle(clean.slice(0, 42));
  }

  const activeSessionId = sessionId ?? Date.now();
  setSessionId(activeSessionId);

  try {
    const res = await fetch(`${API}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: clean,
        language,
        history: prior
      })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Something went wrong.');
    }

    const assistantMsg = {
      role: 'assistant',
      content: data.answer
    };

    const updated = [...prior, userMsg, assistantMsg];

    setMessages(updated);
    setSessionId(activeSessionId);
    setSolved(n => n + 1);

    setHistory(h => {
      const existing = h.find(item => item.id === activeSessionId);

      const session = {
        id: activeSessionId,
        title: existing?.title || clean.slice(0, 52),
        messages: updated,
        date: existing?.date || new Date().toLocaleString()
      };

      return [
        session,
        ...h.filter(item => item.id !== activeSessionId)
      ].slice(0, 30);
    });

  } catch (e) {
    setError(e.message || 'Could not connect to the backend. Is Flask running?');
  } finally {
    setLoading(false);
  }
};


    const runCode = async () => {
if (!code.trim()) {
  setOutput("Please enter some code first.");
  return;
}

setRunning(true);
setOutput("Running your code...");

try {
  const response = await fetch(`${API}/run`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      code: code,
      language: playLanguage
    })
  });

  const data = await response.json();

  if (!response.ok) {
    setOutput(data.error || "Execution failed.");
  } else {
    setOutput(
      [data.output, data.error]
        .filter(Boolean)
        .join("\n") || "Program executed successfully. No output."
    );
  }

} catch (error) {
  setOutput("Could not connect to the code execution server.");
} finally {
  setRunning(false);
}
};

  const loadChat = (item) => {
  setMessages(item.messages || []);
  setSessionTitle(item.title || 'Previous session');
  setSessionId(item.id);
  setActive('Dashboard');
  setMobileOpen(false);
  setError('');
};

  const deleteHistory = (id) => setHistory(h => h.filter(item => item.id !== id));

  return (
    <div className={`app ${dark ? 'dark' : 'light'}`}>
      <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
        {mobileOpen ? <X /> : <Menu />}
      </button>
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-icon"><Bot size={23}/></div><div><b>Code Mentor</b><span>AI</span></div></div>
        <button className="new-chat" onClick={startNew}><Plus size={17}/> New session</button>
        <nav>{nav.map(({label, icon: Icon}) => (
          <button key={label} className={`nav-item ${active === label ? 'selected' : ''}`} onClick={() => {setActive(label); setMobileOpen(false);}}>
            <Icon size={17}/><span>{label}</span>
          </button>
        ))}</nav>
        <div className="sidebar-bottom"><div className="mini-avatar"><Bot size={17}/></div><div><b>DSA Learning Mode</b><small>Powered by Gemini</small></div></div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div><div className="eyebrow">YOUR PERSONAL CODING TUTOR</div><h1>{active === 'Dashboard' ? <>Coding <span>Instructor AI</span></> : active}</h1></div>
          <div className="top-actions">
            <button className="soft-btn" onClick={() => setDark(!dark)}>{dark ? <Sun size={16}/> : <Moon size={16}/>} {dark ? 'Light mode' : 'Dark mode'}</button>
            <button className="soft-btn" onClick={() => setActive('Settings')}><UserRound size={16}/> Profile</button>
          </div>
        </header>

        {active === 'Dashboard' && (
          <>
            <section className="overview-grid">
              <div className="panel stats-panel">
                <div className="stat-card"><div className="stat-icon purple"><GitBranch/></div><strong>{solved.toLocaleString()}</strong><span>Questions solved</span></div>
                <div className="stat-card"><div className="stat-icon cyan"><Languages/></div><strong>5</strong><span>Languages supported</span></div>
                <div className="stat-card"><div className="stat-icon green"><GraduationCap/></div><strong>{topics.length}</strong><span>DSA learning tracks</span></div>
              </div>
              <div className="panel topics-panel">
                <h3><Flame size={18}/> Popular DSA topics</h3>
                <div className="topic-list">{topics.slice(0,5).map(t => <button key={t} onClick={() => ask(`Teach me ${t} from beginner level with an example in ${language}.`)}><ChevronRight size={16}/>{t}</button>)}</div>
              </div>
            </section>

            <section className="panel ask-panel">
              <div className="panel-heading"><span className="heading-icon">?</span><h2>Ask a DSA question</h2><span className="heading-tag"><Sparkles size={13}/> AI tutor</span></div>
              <div className="notice"><span>i</span><div><b>How to use:</b> Ask any Data Structures or Algorithms question. Your instructor explains the idea, provides code, walks through an example, and analyzes complexity.<small>Tip: Mention your preferred programming language for more relevant code.</small></div></div>
              <div className="input-label"><Code2 size={17}/> Your coding question</div>
              <textarea value={question} onChange={e => setQuestion(e.target.value)} onKeyDown={e => {if (e.key === 'Enter' && !e.shiftKey) {e.preventDefault(); ask();}}} placeholder="e.g., Explain binary search in Java with a dry run..." />
              <div className="composer-bottom">
                <label className="language-select">Language <select value={language} onChange={e => setLanguage(e.target.value)}>{['Java','Python','C','C++','JavaScript'].map(x => <option key={x}>{x}</option>)}</select></label>
                <button className="ask-button" onClick={() => ask()} disabled={!question.trim() || loading}>{loading ? <><span className="spinner"/> Thinking...</> : <><Send size={16}/> Ask Coding Instructor</>}</button>
              </div>
              {error && <div className="error-box">{error}</div>}
            </section>

            {(messages.length > 0 || loading) && <section className="panel response-panel">
              <div className="panel-heading"><span className="response-icon"><GraduationCap size={17}/></span><h2>Instructor's response</h2><span className="heading-tag">{sessionTitle}</span></div>
              <div className="conversation">
                {messages.map((m,i) => 
<article className={`message ${m.role}`} key={i}>
  <div className="message-avatar">
    {m.role === 'assistant' ? <Bot size={17} /> : <UserRound size={17} />}
  </div>

  <div className="message-body">
    <b>{m.role === 'assistant' ? 'Code Mentor AI' : 'You'}</b>

    <div className="markdown">
      <ReactMarkdown
        components={{
          pre: ({ children }) => {
            const codeElement = React.Children
              .toArray(children)
              .find(React.isValidElement);

            if (codeElement && codeElement.type === 'code') {
              return (
                <MarkdownCode
                  className={codeElement.props.className}
                >
                  {codeElement.props.children}
                </MarkdownCode>
              );
            }

            return <pre>{children}</pre>;
          }
        }}
      >
        {m.content}
      </ReactMarkdown>
    </div>
  </div>
</article>
)}
                {loading && <div className="typing"><span/><span/><span/> Code Mentor is thinking...</div>}
                <div ref={bottomRef}/>
              </div>
            </section>}

            {messages.length === 0 && <section className="starter-section"><div className="starter-title"><MessageSquare size={16}/> Try asking</div><div className="starter-grid">{starters.map(s => <button key={s} onClick={() => ask(s)}>{s}<ChevronRight size={15}/></button>)}</div></section>}
          </>
        )}

        {active === 'History' && <section className="panel page-panel"><div className="panel-heading"><History/><h2>Recent conversations</h2></div>{history.length ? history.map(item => <div className="history-row" key={item.id}><button className="history-open" onClick={() => loadChat(item)}><MessageSquare size={17}/><span><b>{item.title}</b><small>{item.date}</small></span></button><button className="icon-btn" onClick={() => deleteHistory(item.id)} title="Delete"><Trash2 size={16}/></button></div>) : <div className="empty-state"><History size={34}/><b>No conversations yet</b><span>Your DSA questions will appear here.</span></div>}</section>}

        {active === 'Tutorials' && <section className="panel page-panel"><div className="panel-heading"><BookOpen/><h2>DSA learning tracks</h2></div><p className="muted">Choose a topic to ask the AI instructor for a guided lesson.</p><div className="tutorial-grid">{topics.map((t,i) => <button className="tutorial-card" key={t} onClick={() => {setActive('Dashboard'); ask(`Teach me ${t} from beginner to interview level in ${language}, with examples and practice questions.`);}}><span className="tutorial-number">0{i+1}</span><b>{t}</b><small>Learn concepts · Examples · Practice</small><ChevronRight/></button>)}</div></section>}

        
{active === 'Playground' && (
  <section className="panel page-panel">
    <div className="panel-heading">
      <Code2 />
      <h2>Interactive Coding Playground</h2>
    </div>

    <p className="muted">
      Write, edit and practise your DSA programs.
    </p>

    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '12px',
      margin: '20px 0'
    }}>
      <label>
        Programming Language:
        <select
          value={playLanguage}
          onChange={e => {
            const selected = e.target.value;
            setPlayLanguage(selected);
            setOutput('');
            setCode(
              selected === 'Python'
                ? 'print("Hello, Code Mentor AI!")'
                : selected === 'Java'
                ? 'class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, Code Mentor AI!");\n  }\n}'
                : selected === 'C++'
                ? '#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << "Hello, Code Mentor AI!";\n  return 0;\n}'
                : 'console.log("Hello, Code Mentor AI!");'
            );
          }}
        >
          <option>Python</option>
          <option>Java</option>
          <option>C++</option>
          <option>JavaScript</option>
        </select>
      </label>

      <button
        className="danger-btn"
        onClick={() => {
          setCode('');
          setOutput('');
        }}
      >
        Clear
      </button>
    </div>

    <div style={{
      border: '1px solid #344054',
      borderRadius: '10px',
      overflow: 'hidden'
    }}>
      <CodeMirror
        value={code}
        height="420px"
        theme="dark"
        extensions={[
          playLanguage === 'Python'
            ? python()
            : playLanguage === 'Java'
            ? java()
            : playLanguage === 'C++'
            ? cpp()
            : javascript()
        ]}
        onChange={value => setCode(value)}
      />
    </div>

    <div style={{
      display: 'flex',
      gap: '12px',
      marginTop: '18px'
    }}>
      <button
  onClick={runCode}
  disabled={running}
>
  {running ? "Running..." : "Run Code"}
</button>
    </div>

    <div style={{
      marginTop: '22px',
      padding: '16px',
      background: '#0b1220',
      borderRadius: '10px',
      minHeight: '100px'
    }}>
      <h3 style={{ color: '#67e8f9' }}>Output Console</h3>
      <pre style={{
        color: '#e2e8f0',
        whiteSpace: 'pre-wrap'
      }}>
        {output || 'Your program output will appear here...'}
      </pre>
    </div>
  </section>
)}


        {active === 'Settings' && <section className="panel page-panel"><div className="panel-heading"><Settings/><h2>Settings</h2></div><div className="setting-row"><div><b>Appearance</b><small>Switch between dark and light theme</small></div><button className="soft-btn" onClick={() => setDark(!dark)}>{dark ? 'Dark mode' : 'Light mode'}</button></div><div className="setting-row"><div><b>Preferred language</b><small>Default language for code examples</small></div><select value={language} onChange={e => setLanguage(e.target.value)}>{['Java','Python','C','C++','JavaScript'].map(x => <option key={x}>{x}</option>)}</select></div><div className="setting-row"><div><b>Local data</b><small>Chat history is stored in this browser only</small></div><button className="danger-btn" onClick={() => {setHistory([]); setSolved(0); localStorage.removeItem('cm-history'); localStorage.removeItem('cm-solved');}}>Clear data</button></div></section>}
        <footer>Code Mentor AI <span>•</span> Learn DSA one concept at a time</footer>
      </main>
    </div>
  );
}

export default App;

