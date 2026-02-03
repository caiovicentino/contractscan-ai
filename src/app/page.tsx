'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

interface AnalysisResult {
  summary: string;
  riskLevel: 'low' | 'medium' | 'high';
  keyObligations: string[];
  redFlags: string[];
  recommendations: string[];
  importantDates: string[];
  financialTerms: string[];
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');
  const [inputMethod, setInputMethod] = useState<'upload' | 'paste'>('upload');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setError('');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const analyzeContract = async () => {
    if (!file && !text.trim()) {
      setError('Please upload a file or paste contract text');
      return;
    }

    setAnalyzing(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      if (file) {
        formData.append('file', file);
      } else {
        formData.append('text', text);
      }

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Analysis failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setAnalyzing(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-purple-500/20 border border-purple-500/30 rounded-full px-4 py-2 mb-6">
            <span className="text-purple-300 text-sm font-medium">🔍 AI-Powered Contract Analysis</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            ContractScan <span className="text-purple-400">AI</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Never sign a bad contract again. Our AI analyzes contracts in seconds,
            highlighting risks, obligations, and red flags in plain language.
          </p>
        </div>

        {/* Main Card */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-8 shadow-2xl">
            {/* Input Method Toggle */}
            <div className="flex gap-4 mb-6">
              <button
                onClick={() => setInputMethod('upload')}
                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                  inputMethod === 'upload'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                📄 Upload File
              </button>
              <button
                onClick={() => setInputMethod('paste')}
                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                  inputMethod === 'paste'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                📝 Paste Text
              </button>
            </div>

            {/* Upload Area */}
            {inputMethod === 'upload' ? (
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
                  isDragActive
                    ? 'border-purple-400 bg-purple-500/20'
                    : 'border-gray-500 hover:border-purple-400 hover:bg-white/5'
                }`}
              >
                <input {...getInputProps()} />
                {file ? (
                  <div className="text-white">
                    <p className="text-lg font-medium">📄 {file.name}</p>
                    <p className="text-gray-400 text-sm mt-2">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                    <p className="text-purple-400 text-sm mt-4">Click or drop to replace</p>
                  </div>
                ) : (
                  <div className="text-gray-300">
                    <p className="text-4xl mb-4">📤</p>
                    <p className="text-lg font-medium">
                      {isDragActive ? 'Drop your contract here...' : 'Drag & drop your contract'}
                    </p>
                    <p className="text-gray-500 text-sm mt-2">
                      PDF, DOC, DOCX, or TXT (max 10MB)
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your contract text here..."
                className="w-full h-64 bg-white/5 border border-gray-600 rounded-xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 resize-none"
              />
            )}

            {/* Error Message */}
            {error && (
              <div className="mt-4 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300">
                {error}
              </div>
            )}

            {/* Analyze Button */}
            <button
              onClick={analyzeContract}
              disabled={analyzing || (!file && !text.trim())}
              className="w-full mt-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {analyzing ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Analyzing Contract...
                </>
              ) : (
                <>🔍 Analyze Contract</>
              )}
            </button>
          </div>

          {/* Results */}
          {result && (
            <div className="mt-8 space-y-6">
              {/* Summary Card */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-white">Analysis Summary</h2>
                  <span className={`px-4 py-2 rounded-full font-semibold ${getRiskColor(result.riskLevel)}`}>
                    {result.riskLevel.toUpperCase()} RISK
                  </span>
                </div>
                <p className="text-gray-300 leading-relaxed">{result.summary}</p>
              </div>

              {/* Red Flags */}
              {result.redFlags.length > 0 && (
                <div className="bg-red-500/10 backdrop-blur-lg rounded-2xl border border-red-500/30 p-6">
                  <h3 className="text-xl font-bold text-red-400 mb-4 flex items-center gap-2">
                    🚨 Red Flags
                  </h3>
                  <ul className="space-y-3">
                    {result.redFlags.map((flag, i) => (
                      <li key={i} className="flex items-start gap-3 text-gray-300">
                        <span className="text-red-400 mt-1">⚠️</span>
                        {flag}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Key Obligations */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
                <h3 className="text-xl font-bold text-purple-400 mb-4 flex items-center gap-2">
                  📋 Your Key Obligations
                </h3>
                <ul className="space-y-3">
                  {result.keyObligations.map((obligation, i) => (
                    <li key={i} className="flex items-start gap-3 text-gray-300">
                      <span className="text-purple-400 mt-1">•</span>
                      {obligation}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Financial Terms */}
              {result.financialTerms.length > 0 && (
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
                  <h3 className="text-xl font-bold text-green-400 mb-4 flex items-center gap-2">
                    💰 Financial Terms
                  </h3>
                  <ul className="space-y-3">
                    {result.financialTerms.map((term, i) => (
                      <li key={i} className="flex items-start gap-3 text-gray-300">
                        <span className="text-green-400 mt-1">$</span>
                        {term}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Important Dates */}
              {result.importantDates.length > 0 && (
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
                  <h3 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
                    📅 Important Dates
                  </h3>
                  <ul className="space-y-3">
                    {result.importantDates.map((date, i) => (
                      <li key={i} className="flex items-start gap-3 text-gray-300">
                        <span className="text-yellow-400 mt-1">📌</span>
                        {date}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations */}
              <div className="bg-purple-500/10 backdrop-blur-lg rounded-2xl border border-purple-500/30 p-6">
                <h3 className="text-xl font-bold text-purple-400 mb-4 flex items-center gap-2">
                  💡 Recommendations
                </h3>
                <ul className="space-y-3">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-3 text-gray-300">
                      <span className="text-purple-400 mt-1">→</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Features Section */}
        <div className="max-w-6xl mx-auto mt-24">
          <h2 className="text-3xl font-bold text-white text-center mb-12">
            Why Use ContractScan AI?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white/5 backdrop-blur rounded-xl p-6 border border-white/10">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold text-white mb-2">Instant Analysis</h3>
              <p className="text-gray-400">
                Get a complete contract breakdown in seconds, not hours.
              </p>
            </div>
            <div className="bg-white/5 backdrop-blur rounded-xl p-6 border border-white/10">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold text-white mb-2">Plain Language</h3>
              <p className="text-gray-400">
                No legal jargon. We explain everything in simple terms you can understand.
              </p>
            </div>
            <div className="bg-white/5 backdrop-blur rounded-xl p-6 border border-white/10">
              <div className="text-4xl mb-4">🛡️</div>
              <h3 className="text-xl font-semibold text-white mb-2">Risk Detection</h3>
              <p className="text-gray-400">
                Automatically identify hidden risks, unfair terms, and red flags.
              </p>
            </div>
          </div>
        </div>

        {/* Pricing Section */}
        <div className="max-w-4xl mx-auto mt-24">
          <h2 className="text-3xl font-bold text-white text-center mb-12">
            Simple Pricing
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white/5 backdrop-blur rounded-xl p-8 border border-white/10">
              <h3 className="text-2xl font-bold text-white mb-2">Basic</h3>
              <div className="text-4xl font-bold text-purple-400 mb-4">
                $19<span className="text-lg text-gray-400">/month</span>
              </div>
              <ul className="space-y-3 text-gray-300 mb-6">
                <li>✓ 10 contract analyses/month</li>
                <li>✓ PDF & text support</li>
                <li>✓ Risk assessment</li>
                <li>✓ Email support</li>
              </ul>
              <button className="w-full py-3 bg-white/10 text-white rounded-lg hover:bg-white/20 transition">
                Coming Soon
              </button>
            </div>
            <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 backdrop-blur rounded-xl p-8 border border-purple-500/30 relative">
              <div className="absolute -top-3 right-4 bg-purple-500 text-white text-sm font-semibold px-3 py-1 rounded-full">
                POPULAR
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Pro</h3>
              <div className="text-4xl font-bold text-purple-400 mb-4">
                $49<span className="text-lg text-gray-400">/month</span>
              </div>
              <ul className="space-y-3 text-gray-300 mb-6">
                <li>✓ Unlimited analyses</li>
                <li>✓ All file formats</li>
                <li>✓ Comparison mode</li>
                <li>✓ Priority support</li>
                <li>✓ API access</li>
              </ul>
              <button className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition">
                Coming Soon
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-24 text-center text-gray-500 text-sm">
          <p>Made with ❤️ for freelancers and small businesses</p>
          <p className="mt-2">Part of the 10-Day AI Challenge</p>
        </footer>
      </div>
    </main>
  );
}
