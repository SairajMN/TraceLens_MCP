# TraceLens MCP

**Track, store, compare, and visualize web content changes**

A production-ready Model Context Protocol (MCP) server that enables AI agents and humans to monitor, version control, and analyze changes on any website.

---

## 🚀 Overview

TraceLens solves the problem of tracking evolving web content. You can take immutable snapshots of any webpage at different points in time, compare them with semantic word-level diffs, and visualize changes through an interactive dashboard.

### ✨ Features
- 🔍 DuckDuckGo web search (no API keys required)
- 📄 Clean webpage content extraction
- 💾 Local version-controlled snapshots
- ⚡ Intelligent semantic diff engine
- 🎨 Interactive dashboard UI
- 🎯 7 MCP tools for full workflow
- 🔌 Works with any MCP compatible client

---

## 🏗️ Architecture

### High Level System Design
```mermaid
flowchart TD
    A[MCP Client] --> B[TraceLens MCP Server]
    
    subgraph TraceLens Core
        B --> C[Web Client]
        B --> D[Snapshot Store]
        B --> E[Diff Engine]
        B --> F[UI Generator]
    end
    
    subgraph External Systems
        C --> G[DuckDuckGo]
        C --> H[Any Website]
    end
    
    subgraph Storage
        D --> I[Local Filesystem]
    end
    
    subgraph Tools
        J[trace.search_web]
        K[trace.fetch_page]
        L[trace.snapshot.create]
        M[trace.snapshot.list]
        N[trace.snapshot.compare]
        O[trace.snapshot.delete]
        P[trace.ui.render]
    end
    
    B --> Tools
```

### Complete Workflow Sequence
```mermaid
sequenceDiagram
    participant User
    participant Client
    participant Server
    participant Web
    participant Storage
    participant UI

    User->>Client: "Search for 'rust documentation'"
    Client->>Server: trace.search_web(query)
    Server->>Web: DuckDuckGo HTML POST
    Web-->>Server: Results HTML
    Server-->>Server: Parse + Validate URLs
    Server-->>Client: 10 Search Results
    Client-->>User: Show results list

    User->>Client: "Fetch Wikipedia page"
    Client->>Server: trace.fetch_page(url)
    Server->>Web: GET webpage
    Web-->>Server: Raw HTML
    Server-->>Server: Strip ads/navigation
    Server-->>Server: Extract clean text
    Server-->>Client: Clean content + metadata
    Client-->>User: Show page content

    User->>Client: "Save snapshot"
    Client->>Server: trace.snapshot.create()
    Server->>Storage: Write JSON file
    Storage-->>Server: Success
    Server-->>Client: Snapshot UUID
    Client-->>User: Snapshot saved

    User->>Client: "Compare versions"
    Client->>Server: trace.snapshot.compare(idA, idB)
    Server->>Storage: Read both snapshots
    Storage-->>Server: Content
    Server-->>Server: Word level diff
    Server-->>Server: Generate change blocks
    Server-->>Client: Diff results
    Client-->>User: Show changes

    User->>Client: "Open dashboard"
    Client->>Server: trace.ui.render()
    Server->>F: Generate dashboard data
    F-->>Server: Dashboard JSON
    Server-->>Client: UI payload
    Client-->>User: Open http://localhost:5173
```

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Runtime | Bun 1.0+ | Fast TypeScript execution |
| Protocol | MCP SDK 1.0 | Model Context Protocol implementation |
| Web | node-fetch + Cheerio | Web scraping & content extraction |
| Diff | diff.js | Word-level semantic comparison |
| UI | React + Vite + Tailwind | Interactive dashboard |
| Storage | Local Filesystem | JSON snapshot persistence |
| Validation | Zod | Schema validation for all inputs |

---

## 📋 Complete Workflow Guide

This is the standard end-to-end usage flow:

---

### Step 1: Search the Web
```typescript
// Tool: trace.search_web
// Input:
{
  "query": "rust programming language"
}

// Output:
{
  "results": [
    {
      "title": "Rust Programming Language",
      "url": "https://www.rust-lang.org",
      "snippet": "A language empowering everyone..."
    }
  ]
}
```

Performs DuckDuckGo search and returns 10 relevant results. All URLs are validated automatically.

---

### Step 2: Fetch Web Page
```typescript
// Tool: trace.fetch_page
// Input:
{
  "url": "https://en.wikipedia.org/wiki/Rust_(programming_language)"
}

// Output:
{
  "url": "https://en.wikipedia.org/wiki/Rust_(programming_language)",
  "title": "Rust (programming language)",
  "content": "Rust is a multi-paradigm, general-purpose programming language...",
  "fetchedAt": "2026-05-02T10:00:00.000Z"
}
```

Automatically removes:
- Scripts, styles, iframes
- Navigation menus, footers
- Advertisements and tracking
- Comments and social widgets

Returns only clean readable text content.

---

### Step 3: Create Snapshot
```typescript
// Tool: trace.snapshot.create
// Input:
{
  "key": "rust-docs",
  "url": "https://en.wikipedia.org/wiki/Rust_(programming_language)",
  "title": "Rust (programming language)",
  "content": "CONTENT FROM FETCH_PAGE",
  "fetchedAt": "2026-05-02T10:00:00.000Z"
}

// Output:
{
  "snapshot": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "key": "rust-docs",
    "createdAt": "2026-05-02T10:00:00.000Z"
  }
}
```

✅ Immutable version is saved locally
✅ Automatically assigned UUID v4
✅ Grouped by user-defined key
✅ Stored as human readable JSON

---

### Step 4: List Snapshots
```typescript
// Tool: trace.snapshot.list
// Input:
{
  "key": "rust-docs"
}

// Output:
{
  "snapshots": [
    { "id": "...", "createdAt": "...", "title": "..." },
    { "id": "...", "createdAt": "...", "title": "..." }
  ]
}
```

Returns all snapshots for the given key, ordered chronologically newest first.

---

### Step 5: Compare Versions
```typescript
// Tool: trace.snapshot.compare
// Input:
{
  "key": "rust-docs",
  "snapshotIdA": "UUID_1",
  "snapshotIdB": "UUID_2"
}

// Output:
{
  "generatedAt": "...",
  "summary": {
    "added": 42,
    "removed": 18,
    "changed": 7,
    "totalChanges": 67
  },
  "blocks": [
    {
      "type": "added",
      "after": "New content added here",
      "context": "Surrounding text"
    }
  ]
}
```

Features:
✅ Word level diff (not line based)
✅ Context around each change
✅ Change classification: added/removed/changed/unchanged
✅ Summary statistics

---

### Step 6: Render Dashboard
```typescript
// Tool: trace.ui.render
// Input:
{
  "key": "rust-docs",
  "compareIds": ["UUID_1", "UUID_2"]
}
```

Generates dashboard data and starts UI server at:
> **http://localhost:5173**

---

## 🎨 Dashboard UI Components

```mermaid
flowchart LR
    Dashboard --> SummaryCards
    Dashboard --> Timeline
    Dashboard --> DiffViewer
    Dashboard --> ActionPanel
    
    SummaryCards --> TotalSnapshots
    SummaryCards --> LastUpdated
    SummaryCards --> ChangeCount
    
    Timeline --> ChronologicalList
    Timeline --> ClickToCompare
    
    DiffViewer --> SideBySide
    DiffViewer --> ColorHighlighting
    
    ActionPanel --> RescanButton
    ActionPanel --> DeleteButton
    ActionPanel --> OpenSourceURL
```

### Auto Refresh Mechanism
Dashboard polls `ui/public/dashboard.json` every 5 seconds. No websockets or realtime connections required.

---

## 🚀 Installation & Running

### Prerequisites
- Bun 1.0+ OR Node.js 18+

### Install
```bash
git clone https://github.com/SairajMN/TraceLens_MCP.git
cd TraceLens_MCP
bun install
```

### Build
```bash
bun run build
```

### Quick Start
```bash
bun run quickstart
```
✅ Runs full demo workflow
✅ Creates sample snapshots
✅ Starts UI dashboard
✅ Opens browser automatically

### Development Mode
```bash
bun run dev
```

### Production Mode
```bash
bun run start
```

### With MCP Inspector
```bash
DANGEROUSLY_OMIT_AUTH=true bunx @modelcontextprotocol/inspector@0.6.0 node dist/index.js
```

---

## 🔌 Claude Desktop Integration

Add to your Claude Desktop config:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
```json
{
  "mcpServers": {
    "tracelens": {
      "command": "bun",
      "args": ["run", "start"],
      "cwd": "/path/to/TraceLens_MCP"
    }
  }
}
```

Restart Claude Desktop. All `trace.*` tools will appear.

---

## 📂 Project Structure

```
TraceLens_MCP/
├── src/
│   ├── index.ts          # MCP Server entry point
│   ├── models/           # TypeScript interfaces
│   │   ├── Snapshot.ts
│   │   ├── Diff.ts
│   │   └── Web.ts
│   ├── services/         # Core business logic
│   │   ├── webClient.ts  # Search + fetch
│   │   ├── fileStore.ts  # CRUD persistence
│   │   └── diffEngine.ts # Comparison logic
│   └── tools/            # MCP Tool handlers
│       ├── searchWeb.ts
│       ├── fetchPage.ts
│       ├── snapshotCreate.ts
│       ├── snapshotCompare.ts
│       └── uiRender.ts
├── ui/                   # React Dashboard
└── data/snapshots/       # Stored snapshots
```

---

## ⚙️ Configuration

Create `.env` file:
```env
# Optional API Keys
INCEPTION_API_KEY=your_key_here

# Storage
DATA_DIR=./data/snapshots
MAX_CONTENT_SIZE=1048576

# UI
UI_PORT=5173
```

---

## 🐛 Known Issues & Fixes

| Issue | Fix |
|---|---|
| Empty search results | Fixed - DuckDuckGo HTML API now used |
| Invalid URL format | Fixed - proper URL validation added |
| 401 Unauthorized in inspector | Run with `DANGEROUSLY_OMIT_AUTH=true` |
| Infinite connection loops | Use inspector version `0.6.0` |

---

## 🧪 Testing

```bash
# Run full demo workflow
bun run demo

# Verify installation
bun run verify

# Type check
bun run typecheck
```

---

## 📄 License

MIT License. Free for personal and commercial use.

---

## 🤝 Contributing

1.  Fork the repository
2.  Create feature branch
3.  Add your changes
4.  Run typecheck
5.  Submit pull request

---

> Built for the Model Context Protocol ecosystem. Solves the real world problem of tracking changing web documentation, changelogs, and content that evolves over time.