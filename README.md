# Planner - Modern Task Management App

A modern, minimal task planner web application built with React, TypeScript, and Tailwind CSS. Features hierarchical folder organization, smart views, powerful filtering, and a beautiful dark/light theme.

## ✨ Features

### 📁 Folders & Organization
- **Hierarchical Folders**: Create nested folders with unlimited depth
- **Drag & Drop**: Reorganize folders and tasks (coming soon)
- **Breadcrumb Navigation**: Easy navigation through folder hierarchy
- **Smart Views**: All Tasks, Today, Upcoming, Overdue, Completed

### 📝 Task Management
- **Rich Task Creation**: Title, description, status, priority, due dates
- **Tag System**: Organize tasks with custom tags
- **Time Estimation**: Track estimated hours for better planning
- **Status Tracking**: Todo, In Progress, Done with visual indicators
- **Priority Levels**: High, Medium, Low with color coding

### 🔍 Search & Filter
- **Instant Search**: Real-time search across titles, descriptions, and tags
- **Multi-Filter Support**: Filter by status, priority, tags, due dates
- **Advanced Sorting**: Sort by date, priority, status, title, creation time
- **Filter Persistence**: Filters remain active across sessions

### 🎨 User Experience
- **Dark/Light Theme**: System-aware theme with manual override
- **Responsive Design**: Works beautifully on desktop, tablet, and mobile
- **Keyboard Shortcuts**: Power-user friendly navigation
- **Toggleable Sidebar**: Collapsible navigation for more workspace

### 💾 Data Management
- **Local Storage**: All data persists locally in your browser
- **Export/Import**: Backup and restore your data as JSON
- **Activity Tracking**: Automatic logging of status changes and time entries

### ⌨️ Keyboard Shortcuts
- `N` - Create new task
- `F` - Create new folder
- `/` - Focus search
- `Cmd/Ctrl + B` - Toggle sidebar
- `Cmd/Ctrl + K` - Command palette (coming soon)
- `Escape` - Unfocus current input

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd planner
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 🏗️ Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: Zustand with persistence
- **Icons**: Lucide React
- **Date Handling**: date-fns

### Project Structure
```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Basic UI primitives (Button, Input, Card, etc.)
│   ├── Layout/         # Layout components (Header, Sidebar)
│   └── Task/           # Task-specific components
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
├── store/              # Zustand store configuration
├── types/              # TypeScript type definitions
└── data/               # Seed data and constants
```

### Key Components

- **`useAppStore`**: Central state management with Zustand
- **`TaskCard`**: Individual task display with actions
- **`TaskList`**: Grid layout for task cards with filtering
- **`Sidebar`**: Navigation with folder tree and smart views
- **`Header`**: Search, filters, and global actions

## 🎯 Core Data Models

### Folder
```typescript
interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

### Task
```typescript
interface Task {
  id: string;
  folderId: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate: Date | null;
  tags: string[];
  estimatedHours: number | null;
  createdAt: Date;
  updatedAt: Date;
}
```

### Activity
```typescript
interface Activity {
  id: string;
  taskId: string;
  type: 'comment' | 'time-log' | 'status-change';
  content: string;
  durationMinutes: number | null;
  createdAt: Date;
}
```

## 🔧 Configuration

### Environment Variables
None required - the app runs entirely in the browser.

### Customization

#### Themes
Themes are automatically applied based on system preference. Users can override with the theme toggle in the header.

#### Default Data
Modify `src/data/seedData.ts` to change the initial folders and tasks for new users.

## 📱 Browser Support

- **Chrome**: 88+
- **Firefox**: 85+
- **Safari**: 14+
- **Edge**: 88+

Modern browsers with ES2020 support.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎨 Design Philosophy

This planner follows principles of:
- **Minimalism**: Clean, uncluttered interface
- **Speed**: Fast, responsive interactions
- **Accessibility**: Keyboard navigation and screen reader support
- **Progressive Enhancement**: Core functionality works without JavaScript

## 🚧 Roadmap

- [ ] Command palette for quick actions
- [ ] Drag & drop for task and folder reordering
- [ ] Calendar view integration
- [ ] Time tracking with pomodoro timer
- [ ] Bulk operations for multiple tasks
- [ ] Markdown support in task descriptions
- [ ] Collaboration features
- [ ] Mobile app (React Native)

## 📞 Support

For support, please open an issue on GitHub or contact the development team.

---

**Happy Planning! 🎯**