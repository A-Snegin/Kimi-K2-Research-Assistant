'use client';

import { useState, useRef, useEffect } from 'react';
import { Brain, Search, Code, FileText, Send, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ThinkingStep {
  id: string;
  content: string;
  timestamp: number;
}

interface ToolCall {
  id: string;
  name: string;
  arguments: any;
  result?: any;
  status: 'pending' | 'running' | 'completed' | 'error';
  timestamp: number;
}

interface Metrics {
  thinkingTokens: number;
  toolCalls: number;
  elapsedTime: number;
  inputTokens: number;
  outputTokens: number;
}

const EXAMPLE_QUERIES = [
  "Research Notion, Obsidian, and Roam Research. Find pricing, create a comparison chart, and generate a PDF report.",
  "Analyze the top 3 AI coding assistants. Research pricing and features, create visualizations, and export a PDF.",
  "Research cloud storage providers. Find pricing tiers, calculate cost per GB, create a chart, and generate a PDF decision matrix."
];

export default function Home() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingSteps, setThinkingSteps] = useState<ThinkingStep[]>([]);
  const [toolCalls, setToolCalls] = useState<ToolCall[]>([]);
  const [finalResult, setFinalResult] = useState('');
  const [metrics, setMetrics] = useState<Metrics>({
    thinkingTokens: 0,
    toolCalls: 0,
    elapsedTime: 0,
    inputTokens: 0,
    outputTokens: 0,
  });

  const thinkingRef = useRef<HTMLDivElement>(null);
  const toolCallsRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number>(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (thinkingRef.current) {
      thinkingRef.current.scrollTop = thinkingRef.current.scrollHeight;
    }
  }, [thinkingSteps]);

  useEffect(() => {
    if (toolCallsRef.current) {
      toolCallsRef.current.scrollTop = toolCallsRef.current.scrollHeight;
    }
  }, [toolCalls]);

  // Trigger reveal animations on mount
  useEffect(() => {
    const revealElements = document.querySelectorAll('.reveal-element, .reveal-left, .reveal-right, .reveal-scale');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('revealed');
          }, 50);
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(element => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;

    setIsLoading(true);
    setThinkingSteps([]);
    setToolCalls([]);
    setFinalResult('');
    setMetrics({
      thinkingTokens: 0,
      toolCalls: 0,
      elapsedTime: 0,
      inputTokens: 0,
      outputTokens: 0,
    });

    startTimeRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        elapsedTime: Math.floor((Date.now() - startTimeRef.current) / 1000),
      }));
    }, 1000);

    try {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No reader available');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.type === 'thinking') {
                setThinkingSteps(prev => [...prev, {
                  id: `thinking-${Date.now()}-${Math.random()}`,
                  content: data.content,
                  timestamp: Date.now(),
                }]);
                setMetrics(prev => ({
                  ...prev,
                  thinkingTokens: prev.thinkingTokens + (data.tokens || 0),
                }));
              } else if (data.type === 'tool_call') {
                setToolCalls(prev => {
                  const existing = prev.find(tc => tc.id === data.id);
                  if (existing) {
                    return prev.map(tc => tc.id === data.id ? { ...tc, ...data } : tc);
                  }
                  return [...prev, data];
                });
                if (data.status === 'completed') {
                  setMetrics(prev => ({
                    ...prev,
                    toolCalls: prev.toolCalls + 1,
                  }));
                }
              } else if (data.type === 'result') {
                setFinalResult(data.content);
              } else if (data.type === 'metrics') {
                setMetrics(prev => ({
                  ...prev,
                  inputTokens: data.inputTokens || prev.inputTokens,
                  outputTokens: data.outputTokens || prev.outputTokens,
                }));
              }
            } catch (e) {
              console.error('Error parsing SSE data:', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setFinalResult('Error: Failed to process request. Please check your API keys and try again.');
    } finally {
      setIsLoading(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
  };

  const getToolIcon = (toolName: string) => {
    switch (toolName) {
      case 'web_search':
        return <Search className="w-4 h-4" />;
      case 'analyze_data':
        return <Code className="w-4 h-4" />;
      case 'create_pdf_report':
        return <FileText className="w-4 h-4" />;
      default:
        return <Brain className="w-4 h-4" />;
    }
  };

  const getToolStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'running':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'error':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 reveal-element">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Brain className="w-10 h-10" style={{ stroke: 'url(#iconGradient)' }} />
            <h1 className="text-4xl font-bold gradient-text">
              Kimi K2 Thinking Demo
            </h1>
          </div>
          <p className="text-text-secondary text-lg">
            Extended reasoning and multi-tool capabilities with real-time streaming
          </p>
        </div>

        {/* SVG Gradient Definition */}
        <svg width="0" height="0" style={{ position: 'absolute' }}>
          <defs>
            <linearGradient id="iconGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#3EAE2C', stopOpacity: 1 }} />
              <stop offset="20%" style={{ stopColor: '#00A65B', stopOpacity: 1 }} />
              <stop offset="40%" style={{ stopColor: '#009B85', stopOpacity: 1 }} />
              <stop offset="60%" style={{ stopColor: '#008EA8', stopOpacity: 1 }} />
              <stop offset="80%" style={{ stopColor: '#007EBD', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: '#006CC1', stopOpacity: 1 }} />
            </linearGradient>
          </defs>
        </svg>

        {/* Input Area */}
        <div className="glass rounded-2xl shadow-glow p-6 mb-6 reveal-element reveal-delay-1">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Research Query
              </label>
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter your research query..."
                className="form-textarea resize-none"
                rows={3}
                disabled={isLoading}
              />
            </div>

            {/* Example Prompts */}
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_QUERIES.map((example, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setQuery(example)}
                  disabled={isLoading}
                  className="text-xs px-3 py-1.5 bg-gradient-1/10 text-gradient-1 rounded-full hover:bg-gradient-1/20 transition-all disabled:opacity-50 border border-gradient-1/20 hover:border-gradient-1/40"
                >
                  Example {idx + 1}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="w-full flex items-center justify-center gap-2 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Start Research
                </>
              )}
            </button>
          </form>
        </div>

        {/* Metrics Panel */}
        <div className="glass rounded-2xl shadow-glow p-6 mb-6 reveal-element reveal-delay-2">
          <h2 className="text-lg font-semibold gradient-text-primary mb-4">
            Real-time Metrics
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gradient-1">
                {metrics.thinkingTokens}
              </div>
              <div className="text-xs text-text-muted">Thinking Tokens</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gradient-2">
                {metrics.toolCalls}
              </div>
              <div className="text-xs text-text-muted">Tool Calls</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gradient-4">
                {metrics.elapsedTime}s
              </div>
              <div className="text-xs text-text-muted">Elapsed Time</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gradient-5">
                {metrics.inputTokens}
              </div>
              <div className="text-xs text-text-muted">Input Tokens</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gradient-6">
                {metrics.outputTokens}
              </div>
              <div className="text-xs text-text-muted">Output Tokens</div>
            </div>
          </div>
        </div>

        {/* Three-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Thinking Column */}
          <div className="glass rounded-2xl shadow-glow overflow-hidden reveal-element reveal-delay-3">
            <div className="bg-gradient-primary px-4 py-3 flex items-center gap-2">
              <Brain className="w-5 h-5" />
              <h3 className="font-semibold text-white">Thinking Process</h3>
            </div>
            <div
              ref={thinkingRef}
              className="p-4 h-[600px] overflow-y-auto custom-scrollbar space-y-3"
            >
              {thinkingSteps.length === 0 && !isLoading && (
                <p className="text-text-muted text-sm italic">
                  Thinking steps will appear here...
                </p>
              )}
              {thinkingSteps.map((step) => (
                <div
                  key={step.id}
                  className="p-3 bg-gradient-1/10 border border-gradient-1/20 rounded-lg text-sm text-text-secondary"
                >
                  {step.content}
                </div>
              ))}
            </div>
          </div>

          {/* Tool Calls Column */}
          <div className="glass rounded-2xl shadow-glow overflow-hidden reveal-element reveal-delay-4">
            <div className="bg-gradient-2 px-4 py-3 flex items-center gap-2" style={{ background: 'linear-gradient(135deg, #00A65B 0%, #009B85 100%)' }}>
              <Code className="w-5 h-5 text-white" />
              <h3 className="font-semibold text-white">Tool Calls</h3>
            </div>
            <div
              ref={toolCallsRef}
              className="p-4 h-[600px] overflow-y-auto custom-scrollbar space-y-3"
            >
              {toolCalls.length === 0 && !isLoading && (
                <p className="text-text-muted text-sm italic">
                  Tool calls will appear here...
                </p>
              )}
              {toolCalls.map((tool) => (
                <div
                  key={tool.id}
                  className="border border-border-custom rounded-lg overflow-hidden hover:border-gradient-2/40 transition-all"
                >
                  <div className="p-3 bg-surface flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getToolIcon(tool.name)}
                      <span className="font-medium text-sm text-text-primary">
                        {tool.name}
                      </span>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${getToolStatusColor(
                        tool.status
                      )}`}
                    >
                      {tool.status}
                    </span>
                  </div>
                  <div className="p-3 space-y-2">
                    <div>
                      <div className="text-xs font-semibold text-text-muted mb-1">
                        Arguments:
                      </div>
                      <pre className="text-xs bg-surface p-2 rounded overflow-x-auto text-text-secondary">
                        {JSON.stringify(tool.arguments, null, 2)}
                      </pre>
                    </div>
                    {tool.result && (
                      <div>
                        <div className="text-xs font-semibold text-text-muted mb-1">
                          Result:
                        </div>
                        <pre className="text-xs bg-surface p-2 rounded overflow-x-auto max-h-40 overflow-y-auto text-text-secondary">
                          {typeof tool.result === 'string'
                            ? tool.result
                            : JSON.stringify(tool.result, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Results Column */}
          <div className="glass rounded-2xl shadow-glow overflow-hidden reveal-element reveal-delay-5">
            <div className="bg-gradient-accent px-4 py-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-white" />
              <h3 className="font-semibold text-white">Final Result</h3>
            </div>
            <div
              ref={resultsRef}
              className="p-4 h-[600px] overflow-y-auto custom-scrollbar"
            >
              {!finalResult && !isLoading && (
                <p className="text-text-muted text-sm italic">
                  Final research report will appear here...
                </p>
              )}
              {finalResult && (
                <div className="prose-dark prose prose-sm max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {finalResult}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
