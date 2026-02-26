# DevTest - TreeView & Kanban Board

A React + TypeScript application featuring a fully interactive **Tree View** (file explorer) and **Kanban Board**. This project utilizes `@dnd-kit` for complex drag-and-drop operations and persists user session data using the browser's `localStorage`.

## Features

### 🌳 Tree View (File Explorer)

- **Hierarchical Data**: Infinite nesting of nodes and folders.
- **Drag & Drop**: Seamlessly move nodes within the same folder, or re-parent them by dropping them into different folders.
- **Node Management**: Add, delete, and inline-edit node names.
- **Lazy Loading Simulation**: Expand folders to load their children asynchronously (mocked network delay).
- **Persistent State**: Changes to the tree structure are instantly saved to `localStorage`, so your exact tree setup survives browser refreshes.

### 📋 Kanban Board

- **Drag & Drop**: Move cards smoothly across different columns.
- **Card Management**: Add new task cards, delete cards, or double-click to edit their titles.
- **Persistent State**: Cards and columns are automatically saved to `localStorage`.

---

## 📁 Project Structure

```text
src/
├── components/
│   ├── KanbanBoard/
│   │   ├── KanbanBoard.tsx     # Main wrapper for the Kanban columns and drag context
│   │   ├── KanbanColumn.tsx    # Individual column / drop-zone
│   │   ├── KanbanCard.tsx      # Draggable card item with edit/delete logic
│   │   └── KanbanBoard.css     # Styling for the Kanban view
│   │
│   └── TreeView/
│       ├── TreeView.tsx        # Main wrapper handling cross-parent drag logic and local storage
│       ├── TreeNode.tsx        # Recursive component handling expand/collapse, loading, and editing
│       └── TreeView.css        # Styling for the Tree view
│
├── data/
│   ├── kanbanData.ts           # Initial template data for the Kanban board
│   └── treeData.ts             # Initial template data and lazy-loading fetch simulation for TreeView
│
├── types/
│   ├── kanban.ts               # TypeScript interfaces for Column and Card
│   └── tree.ts                 # TypeScript interfaces for TreeNode
│
├── App.tsx                     # Main layout, Navigation Tabs to switch between Tree and Kanban
├── index.css                   # Global styles and design variables
└── main.tsx                    # React application entry point
```

---

## ⚙️ How It Works (Technical Overview)

1. **State Management & Persistence**:
   - Both `TreeView.tsx` and `KanbanBoard.tsx` initialize their state by checking `localStorage`. If no saved state is found, they fall back to the templates defined in the `data/` folder.
   - A `React.useEffect` hook listens for any mutations to the state arrays (e.g. after a drop completes, or a node is renamed) and immediately saves the stringified JSON back to `localStorage`.
2. **Drag and Drop (`@dnd-kit`)**:
   - The application relies on `@dnd-kit/core` and `@dnd-kit/sortable`.
   - In the **Tree View**, a `<SortableContext>` wraps the children arrays inside each `<TreeNode>`. When a `handleDragEnd` event fires, the application calculates whether the drop occurred inside the same parent (resulting in a simple `arrayMove`) or a completely different parent (resulting in the node being removed from the source array and spliced into the destination array).

3. **Tree Lazy Loading**:
   - The `fetchChildren` function inside `treeData.ts` acts as a mock API endpoint with an artificial timeout.
   - When a folder is expanded that does not yet possess children (`isLoaded: false`), the `TreeNode` asks the parent `TreeView` to fetch the children. The UI shows a loading spinner until the promise resolves and updates the tree state.

---

## 🚀 Getting Started

To run the application locally:

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open the provided `localhost` URL in your browser.
