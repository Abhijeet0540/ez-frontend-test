import React, { useState } from 'react';
import TreeView from './components/TreeView/TreeView';
import KanbanBoard from './components/KanbanBoard/KanbanBoard';
import './index.css';

type Tab = 'tree' | 'kanban';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('tree');

  return (
    <div className="app">
      {/* ── Sticky top nav ── */}
      <nav className="app-nav">
        <div className="app-brand">
          <span className="app-brand-dot" />
          <span>DevTest</span>
        </div>

        <div className="app-tabs">
          <button
            className={`app-tab ${activeTab === 'tree' ? 'active' : ''}`}
            onClick={() => setActiveTab('tree')}
          >
            🌳 Tree View
          </button>
          <button
            className={`app-tab ${activeTab === 'kanban' ? 'active' : ''}`}
            onClick={() => setActiveTab('kanban')}
          >
            📋 Kanban Board
          </button>
        </div>

        <div style={{ width: 80 }} />
      </nav>

      {/* ── Main content ── */}
      <main className="app-content">
        {activeTab === 'tree' ? (
          <>
            <div className="panel-header">
              <h1 className="panel-title">
                <span className="panel-title-icon">🌳</span>
                Tree View
              </h1>
              <p className="panel-subtitle">
                Hierarchical file-explorer component with lazy loading and drag & drop
              </p>
              <div className="feature-badges">
                {['Expand / Collapse', 'Lazy Loading', 'Add Node', 'Delete Node', 'Edit Node', 'Drag & Drop'].map(f => (
                  <span key={f} className="feature-badge">{f}</span>
                ))}
              </div>
            </div>
            <div className="tree-panel">
              <TreeView />
            </div>
          </>
        ) : (
          <>
            <div className="panel-header">
              <h1 className="panel-title">
                <span className="panel-title-icon">📋</span>
                Kanban Board
              </h1>
              <p className="panel-subtitle">
                Project management board with drag & drop cards across columns
              </p>
              <div className="feature-badges">
                {['Add / Delete Cards', 'Drag & Drop', 'Inline Editing', 'Responsive Layout'].map(f => (
                  <span key={f} className="feature-badge">{f}</span>
                ))}
              </div>
            </div>
            <KanbanBoard />
          </>
        )}
      </main>
    </div>
  );
};

export default App;
