import React, { useState } from 'react';
import { Copy, Loader2 } from 'lucide-react'; // Optional: remove if you don't use lucide-react

export default function App() {
  // --- State Management ---
  const [inputText, setInputText] = useState('');
  const [settings, setSettings] = useState({
    // length: 'medium',
    // tone: 'neutral',
    mode: 'bullets', // e.g., "bullets", "neutral",
    maxWords: 100, // e.g., 50, 100, 200
    language: 'English',
  });
  
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);


  const handleSettingChange = (e) => {
    const { name, value } = e.target;
    setSettings((prev) => ({ ...prev, [name]: value }));
  };

  const copyToClipboard = async () => {
    if ('clipboard' in navigator) {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
    }
  };

  // --- Utility Functions ---
  const getWordCount = (text) => {
    return text.trim() ? text.trim().split(/\s+/).length : 0;
  }

  // --- API Call ---
  const handleSummarize = async () => {
    if (!inputText.trim()) return;
    
    setIsLoading(true);
    setError(null);
    setSummary('');

    try {
      const response = await fetch('http://localhost:8080/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          ...settings
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch summary');

      const data = await response.json();
      setSummary(data.summary); // Adjust based on your actual backend response structure
      
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // --- UI Render ---
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'system-ui' }}>
      <h1>AI Text Summarizer</h1>

      {/* Input Section */}
      <div style={{ marginBottom: '20px' }}>
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste your long text here..."
          rows={8}
          style={{ width: '100%', padding: '10px', fontSize: '16px' }}
        />
        <div style={{ fontSize: '14px', color: 'gray', marginTop: '5px' }}>
          Word count: {inputText.trim() ? inputText.trim().split(/\s+/).length : 0}
        </div>
      </div>

      /* Settings Section */
        <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
          <label>
            <b>Max Words:</b>{' '}
            <input
          type="number"
          name="maxWords"
          value={settings.maxWords}
          onChange={handleSettingChange}
          placeholder="e.g., 50, 100, 200"
          min="1"
            />
          </label>

          <label>
            <b>Mode:</b>{' '}
            <select name="mode" value={settings.mode} onChange={handleSettingChange}>
          <option value="neutral">Neutral</option>
          <option value="bullets">Bullet Points</option>
            </select>
          </label>

          <label>
            <b>Language:</b>{' '}
            <input
          type="text"
          name="language"
          value={settings.language}
          onChange={handleSettingChange}
          placeholder="e.g., English, Spanish"
            />
          </label>
        </div>

        {/* Action Button */}
      <button 
        onClick={handleSummarize} 
        disabled={isLoading || !inputText.trim()}
        style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer' }}
      >
        {isLoading ? 'Summarizing...' : 'Summarize'}
      </button>

      {/* Error Message */}
      {error && <div style={{ color: 'red', marginTop: '10px' }}>Error: {error}</div>}

      {/* Results Section */}
      {summary && (
        <div style={{ marginTop: '30px', padding: '20px', border: '1px solid #ccc', borderRadius: '8px', position: 'relative' }}>
          <h3>Summary Result</h3>
          
          <button 
            onClick={copyToClipboard}
            style={{ position: 'absolute', top: '20px', right: '20px', cursor: 'pointer' }}
            title="Copy to clipboard"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>

          <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{summary}</p>
          
          <div style={{ fontSize: '14px', color: 'gray', marginTop: '15px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
            Original words: {getWordCount(inputText)} | Summary words: {getWordCount(summary)}
            <br/>
            <strong>Reduced by: {Math.round((1 - getWordCount(summary) / getWordCount(inputText)) * 100)}%</strong>
          </div>
        </div>
      )}
    </div>
  );
}