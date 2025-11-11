import { NextRequest, NextResponse } from 'next/server';

const MOONSHOT_API_URL = 'https://api.moonshot.cn/v1/chat/completions';
const TAVILY_API_URL = 'https://api.tavily.com/search';

interface ToolDefinition {
  type: string;
  function: {
    name: string;
    description: string;
    parameters: {
      type: string;
      properties: Record<string, any>;
      required: string[];
    };
  };
}

const tools: ToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'web_search',
      description: 'Search the web for information using Tavily API. Returns relevant search results with titles, URLs, and content snippets.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'The search query to find information on the web',
          },
          max_results: {
            type: 'number',
            description: 'Maximum number of results to return (default: 5)',
          },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'analyze_data',
      description: 'Execute Python code for data analysis and visualization. Can create charts, perform calculations, and analyze data.',
      parameters: {
        type: 'object',
        properties: {
          code: {
            type: 'string',
            description: 'Python code to execute for data analysis',
          },
          description: {
            type: 'string',
            description: 'Description of what the code does',
          },
        },
        required: ['code', 'description'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_pdf_report',
      description: 'Generate a professional PDF research report with the provided content.',
      parameters: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'Title of the PDF report',
          },
          content: {
            type: 'string',
            description: 'Markdown content to include in the PDF',
          },
        },
        required: ['title', 'content'],
      },
    },
  },
];

async function executeWebSearch(query: string, maxResults: number = 5): Promise<any> {
  const tavilyApiKey = process.env.TAVILY_API_KEY;
  
  if (!tavilyApiKey) {
    return { error: 'Tavily API key not configured' };
  }

  try {
    const response = await fetch(TAVILY_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        api_key: tavilyApiKey,
        query,
        max_results: maxResults,
        search_depth: 'advanced',
        include_answer: true,
        include_raw_content: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Tavily API error: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      answer: data.answer,
      results: data.results?.map((r: any) => ({
        title: r.title,
        url: r.url,
        content: r.content,
        score: r.score,
      })) || [],
    };
  } catch (error) {
    console.error('Web search error:', error);
    return { error: String(error) };
  }
}

async function executeDataAnalysis(code: string, description: string): Promise<any> {
  // Simulated Python execution - in production, you'd use a sandboxed Python environment
  // For demo purposes, we'll return a mock result
  return {
    description,
    code,
    result: 'Analysis completed successfully. (Note: This is a simulated result. In production, this would execute actual Python code in a sandboxed environment.)',
    chart_url: null,
  };
}

async function createPdfReport(title: string, content: string): Promise<any> {
  // Simulated PDF generation - in production, you'd use a library like jsPDF or Puppeteer
  return {
    title,
    status: 'PDF report generated successfully',
    download_url: '/reports/sample-report.pdf',
    note: 'This is a simulated PDF generation. In production, this would create an actual PDF file.',
  };
}

async function executeTool(toolName: string, args: any): Promise<any> {
  switch (toolName) {
    case 'web_search':
      return executeWebSearch(args.query, args.max_results);
    case 'analyze_data':
      return executeDataAnalysis(args.code, args.description);
    case 'create_pdf_report':
      return createPdfReport(args.title, args.content);
    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}

export async function POST(req: NextRequest) {
  const encoder = new TextEncoder();
  const { query } = await req.json();

  if (!query) {
    return NextResponse.json({ error: 'Query is required' }, { status: 400 });
  }

  const moonshotApiKey = process.env.MOONSHOT_API_KEY;
  if (!moonshotApiKey) {
    return NextResponse.json({ error: 'Moonshot API key not configured' }, { status: 500 });
  }

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (data: any) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      try {
        const messages = [
          {
            role: 'system',
            content: 'You are a research assistant with access to web search, data analysis, and PDF report generation tools. When given a research task, break it down into steps, use the available tools to gather information, analyze data, and create comprehensive reports. Think step-by-step and explain your reasoning.',
          },
          {
            role: 'user',
            content: query,
          },
        ];

        let conversationMessages = [...messages];
        let iterationCount = 0;
        const maxIterations = 10;

        while (iterationCount < maxIterations) {
          iterationCount++;

          const response = await fetch(MOONSHOT_API_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${moonshotApiKey}`,
            },
            body: JSON.stringify({
              model: 'moonshot-v1-128k',
              messages: conversationMessages,
              tools,
              tool_choice: 'auto',
              temperature: 0.7,
              stream: false,
            }),
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Moonshot API error: ${response.statusText} - ${errorText}`);
          }

          const data = await response.json();
          const choice = data.choices?.[0];

          if (!choice) {
            throw new Error('No response from Moonshot API');
          }

          const message = choice.message;

          // Send thinking content if available
          if (message.content) {
            sendEvent({
              type: 'thinking',
              content: message.content,
              tokens: data.usage?.completion_tokens || 0,
            });
          }

          // Handle tool calls
          if (message.tool_calls && message.tool_calls.length > 0) {
            conversationMessages.push(message);

            for (const toolCall of message.tool_calls) {
              const toolName = toolCall.function.name;
              const toolArgs = JSON.parse(toolCall.function.arguments);

              sendEvent({
                type: 'tool_call',
                id: toolCall.id,
                name: toolName,
                arguments: toolArgs,
                status: 'running',
                timestamp: Date.now(),
              });

              try {
                const toolResult = await executeTool(toolName, toolArgs);

                sendEvent({
                  type: 'tool_call',
                  id: toolCall.id,
                  name: toolName,
                  arguments: toolArgs,
                  result: toolResult,
                  status: 'completed',
                  timestamp: Date.now(),
                });

                conversationMessages.push({
                  role: 'tool',
                  tool_call_id: toolCall.id,
                  content: JSON.stringify(toolResult),
                });
              } catch (error) {
                sendEvent({
                  type: 'tool_call',
                  id: toolCall.id,
                  name: toolName,
                  arguments: toolArgs,
                  result: { error: String(error) },
                  status: 'error',
                  timestamp: Date.now(),
                });

                conversationMessages.push({
                  role: 'tool',
                  tool_call_id: toolCall.id,
                  content: JSON.stringify({ error: String(error) }),
                });
              }
            }
          } else {
            // No more tool calls, send final result
            if (message.content) {
              sendEvent({
                type: 'result',
                content: message.content,
              });
            }

            sendEvent({
              type: 'metrics',
              inputTokens: data.usage?.prompt_tokens || 0,
              outputTokens: data.usage?.completion_tokens || 0,
            });

            break;
          }
        }

        controller.close();
      } catch (error) {
        console.error('Error in research API:', error);
        sendEvent({
          type: 'error',
          message: String(error),
        });
        controller.close();
      }
    },
  });

  return new NextResponse(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
