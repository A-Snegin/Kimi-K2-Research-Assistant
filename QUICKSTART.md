# Quick Start Guide

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Add Your API Keys
Create a `.env` file:
```env
MOONSHOT_API_KEY=sk-your-key-here
TAVILY_API_KEY=tvly-your-key-here
```

**Get API Keys:**
- Moonshot: https://platform.moonshot.cn/
- Tavily: https://tavily.com/

### 3. Run the App
```bash
npm run dev
```

Open http://localhost:3000

## 🎯 Try These Examples

### Example 1: Product Research
```
Research Notion, Obsidian, and Roam Research. Find pricing, create a comparison chart, and generate a PDF report.
```

### Example 2: AI Tools Analysis
```
Analyze the top 3 AI coding assistants. Research pricing and features, create visualizations, and export a PDF.
```

### Example 3: Cost Comparison
```
Research cloud storage providers. Find pricing tiers, calculate cost per GB, create a chart, and generate a PDF decision matrix.
```

## 📊 What You'll See

- **Left Panel**: AI's thinking process in real-time
- **Middle Panel**: Tool calls with arguments and results
- **Right Panel**: Final research report in markdown
- **Top Metrics**: Tokens, tool calls, elapsed time

## 🛠️ Available Tools

1. **web_search** - Search the web via Tavily API
2. **analyze_data** - Execute Python for data analysis
3. **create_pdf_report** - Generate PDF reports

## 💡 Tips

- Watch the thinking panel to see AI reasoning
- Tool calls show exactly what's being executed
- Metrics update in real-time
- All panels scroll independently

## 🔧 Troubleshooting

**No response?**
- Check your API keys in `.env`
- Restart the dev server
- Check browser console for errors

**API errors?**
- Verify API keys are valid
- Check API quota limits
- Ensure proper formatting in `.env`

For detailed setup, see `SETUP.md`
