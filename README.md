# Kimi K2 Thinking Demo App

A Next.js web application demonstrating the Kimi K2 Thinking model's extended reasoning and multi-tool capabilities with real-time streaming.

## Features

- **Real-time Thinking Display**: Watch the AI's reasoning process as it happens
- **Tool Call Visualization**: See all tool executions with arguments and results
- **Multi-Tool Support**: 
  - `web_search`: Search the web using Tavily API
  - `analyze_data`: Execute Python code for data analysis
  - `create_pdf_report`: Generate professional PDF reports
- **Live Metrics**: Track thinking tokens, tool calls, elapsed time, and I/O tokens
- **Three-Column Layout**: Independent scrolling panels for thinking, tool calls, and results
- **Markdown Rendering**: Beautiful display of final research reports

## Tech Stack

- Next.js 14
- TypeScript
- Tailwind CSS v3
- React 18
- Moonshot AI API (Kimi K2 Thinking)
- Tavily API (Web Search)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file with your API keys:
```env
MOONSHOT_API_KEY=your_moonshot_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Example Queries

- "Research Notion, Obsidian, and Roam Research. Find pricing, create a comparison chart, and generate a PDF report."
- "Analyze the top 3 AI coding assistants. Research pricing and features, create visualizations, and export a PDF."
- "Research cloud storage providers. Find pricing tiers, calculate cost per GB, create a chart, and generate a PDF decision matrix."

## API Keys

- **Moonshot API**: Get your key from [Moonshot AI](https://platform.moonshot.cn/)
- **Tavily API**: Get your key from [Tavily](https://tavily.com/)
