# Kimi K2 Thinking Demo - Setup Guide

## Overview
This application demonstrates the Kimi K2 Thinking model's extended reasoning capabilities with real-time streaming, tool calls, and multi-step research workflows.

## Prerequisites
- Node.js 18+ installed
- API keys for:
  - **Moonshot AI** (Kimi K2 Thinking model)
  - **Tavily** (Web search)

## Getting Your API Keys

### 1. Moonshot API Key
1. Visit [Moonshot AI Platform](https://platform.moonshot.cn/)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key (it starts with `sk-...`)

### 2. Tavily API Key
1. Visit [Tavily](https://tavily.com/)
2. Sign up for a free account
3. Go to your dashboard
4. Copy your API key

## Installation Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:

```env
MOONSHOT_API_KEY=sk-your-moonshot-api-key-here
TAVILY_API_KEY=tvly-your-tavily-api-key-here
```

**Important:** Never commit your `.env` file to version control!

### 3. Start the Development Server
```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000)

## Features

### Real-time Streaming
- Watch the AI's thinking process as it happens
- See tool calls execute in real-time
- Track metrics (tokens, time, tool calls)

### Three-Column Layout
- **Left Panel (Thinking)**: AI's reasoning steps
- **Middle Panel (Tool Calls)**: Tool executions with arguments and results
- **Right Panel (Results)**: Final research report in markdown

### Available Tools

#### 1. web_search
Searches the web using Tavily API for current information.

**Example:**
```json
{
  "query": "Notion pricing 2024",
  "max_results": 5
}
```

#### 2. analyze_data
Executes Python code for data analysis and visualization.

**Example:**
```json
{
  "code": "import matplotlib.pyplot as plt\nplt.bar(['A', 'B', 'C'], [10, 20, 15])",
  "description": "Create a bar chart comparing options"
}
```

**Note:** Currently simulated. In production, this would run in a sandboxed Python environment.

#### 3. create_pdf_report
Generates professional PDF research reports.

**Example:**
```json
{
  "title": "Cloud Storage Comparison Report",
  "content": "# Executive Summary\n\n..."
}
```

**Note:** Currently simulated. In production, this would generate actual PDF files.

## Example Queries

### Query 1: Product Comparison
```
Research Notion, Obsidian, and Roam Research. Find pricing, create a comparison chart, and generate a PDF report.
```

**Expected Flow:**
1. AI thinks about the research approach
2. Calls `web_search` for each product
3. Calls `analyze_data` to create comparison chart
4. Calls `create_pdf_report` to generate final report
5. Returns comprehensive markdown summary

### Query 2: AI Tools Analysis
```
Analyze the top 3 AI coding assistants. Research pricing and features, create visualizations, and export a PDF.
```

**Expected Flow:**
1. AI identifies top 3 assistants
2. Searches for pricing and features
3. Creates comparison visualizations
4. Generates PDF report

### Query 3: Cost Analysis
```
Research cloud storage providers. Find pricing tiers, calculate cost per GB, create a chart, and generate a PDF decision matrix.
```

**Expected Flow:**
1. Searches for cloud storage providers
2. Extracts pricing information
3. Calculates cost per GB
4. Creates visualization
5. Generates decision matrix PDF

## Architecture

### Frontend (`app/page.tsx`)
- React component with real-time state management
- Server-Sent Events (SSE) for streaming
- Three independent scrollable panels
- Real-time metrics tracking

### Backend (`app/api/research/route.ts`)
- Next.js API route with streaming support
- Moonshot AI integration with tool calling
- Tool execution handlers
- SSE event streaming

### Tool Handlers
- **executeWebSearch**: Tavily API integration
- **executeDataAnalysis**: Python code execution (simulated)
- **createPdfReport**: PDF generation (simulated)

## Customization

### Adding New Tools
1. Define tool in `tools` array in `route.ts`:
```typescript
{
  type: 'function',
  function: {
    name: 'your_tool_name',
    description: 'Tool description',
    parameters: {
      type: 'object',
      properties: {
        // Define parameters
      },
      required: ['param1'],
    },
  },
}
```

2. Implement handler:
```typescript
async function executeYourTool(args: any): Promise<any> {
  // Implementation
}
```

3. Add to switch statement in `executeTool`

### Styling
- Modify `app/globals.css` for global styles
- Update Tailwind classes in `app/page.tsx`
- Customize colors in `tailwind.config.ts`

## Troubleshooting

### API Key Issues
**Error:** "Moonshot API key not configured"
- Ensure `.env` file exists in root directory
- Check that `MOONSHOT_API_KEY` is set correctly
- Restart the dev server after adding keys

### Streaming Issues
**Error:** "No response from Moonshot API"
- Check API key validity
- Verify Moonshot API is accessible
- Check network connectivity

### Tool Execution Errors
**Error:** "Tavily API error"
- Verify `TAVILY_API_KEY` is correct
- Check Tavily API quota/limits
- Ensure API key has proper permissions

## Production Deployment

### Environment Variables
Set these in your hosting platform:
- `MOONSHOT_API_KEY`
- `TAVILY_API_KEY`

### Build Command
```bash
npm run build
```

### Start Command
```bash
npm start
```

### Recommended Platforms
- Vercel (optimized for Next.js)
- Netlify
- AWS Amplify
- Railway

## Performance Optimization

### Token Usage
- Monitor token consumption in metrics panel
- Adjust `temperature` in API calls for consistency
- Use `max_tokens` to limit response length

### Caching
- Implement Redis for tool result caching
- Cache web search results for common queries
- Store generated PDFs for reuse

### Rate Limiting
- Implement rate limiting for API routes
- Add request queuing for high traffic
- Monitor API quota usage

## Security Best Practices

1. **Never expose API keys in frontend code**
2. **Use environment variables for all secrets**
3. **Implement rate limiting on API routes**
4. **Validate and sanitize all user inputs**
5. **Use HTTPS in production**
6. **Implement proper CORS policies**

## Support

For issues or questions:
1. Check this setup guide
2. Review error messages in browser console
3. Check server logs in terminal
4. Verify API key configuration

## License
MIT License - Feel free to use and modify for your projects!
