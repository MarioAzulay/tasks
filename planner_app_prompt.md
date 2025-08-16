# Prompt: Planner App (Tasks, Activities, Folders/Subfolders)

**Goal**  
Build a modern, minimal Planner web app with tasks and activities organized into folders and nested subfolders. Include robust sort/filter, quick search, and a toggleable sidebar. Provide a dark/light theme switcher. Keep the UI clean and fast.

**Tech (if you need to choose, default to this)**  
- React + TypeScript + Vite  
- Tailwind CSS + shadcn/ui + lucide-react icons  
- State: React Query or Zustand (no backend required; mock data + localStorage)  
- Routing: minimal (single-page with optional URL params)

**Core Objects & Fields**  
- Folder: `id`, `name`, `parentId | null`, `createdAt`, `updatedAt`  
- Task: `id`, `folderId`, `title`, `description`, `status`(todo/in-progress/done), `priority`(low/med/high), `dueDate | null`, `tags[]`, `estimatedHours | null`, `createdAt`, `updatedAt`  
- Activity (time/event log tied to a task): `id`, `taskId`, `type`(comment/time-log/status-change), `content`, `durationMinutes | null`, `createdAt`

**Features**  
1. **Folders & Subfolders**  
   - Create, rename, delete folders; drag to nest; breadcrumb navigation.  
2. **Tasks**  
   - CRUD tasks in any folder; rich description (markdown textarea).  
   - Status pill, priority selector, due date picker, tags, estimated hours.  
   - Inline quick-add at top of task list.  
3. **Activities**  
   - Per-task activity feed: comments, status changes, and time entries.  
   - Add manual time logs (duration + optional note).  
4. **Sort & Filter**  
   - Sort by: Due date, Priority, Status, Title, Created, Updated.  
   - Filter by: Status, Priority, Tag, Due (Overdue/Today/This week/No due), Has time logs.  
   - Multi-select filters; show active filter chips with “Clear all”.  
5. **Search**  
   - Instant search across task titles/descriptions and tags.  
6. **Sidebar**  
   - Toggleable left sidebar with folder tree and a “All Tasks”, “Today”, “Upcoming”, “Overdue”, “Completed” smart views.  
   - Sidebar collapses to icons on narrow screens.  
7. **Theming**  
   - Dark/light theme picker with system default; remember selection.  
8. **Keyboard Shortcuts**  
   - `N` new task, `F` new folder, `/` focus search, `Cmd/Ctrl+K` command palette, `Cmd/Ctrl+Enter` save.  
9. **Selection & Bulk Actions**  
   - Multi-select tasks; bulk change status/priority/folder; bulk delete.  
10. **Persistence**  
   - Use localStorage (or IndexedDB) to persist all data. Provide an Export/Import JSON option.  
11. **Performance & UX**  
   - Virtualize long lists; optimistic UI updates; empty states and skeleton loaders.  
12. **Accessibility**  
   - Full keyboard nav, focus states, ARIA labels for toggles/pickers.

**UI Requirements**  
- Clean, two-pane layout: Sidebar (folders/smart views) + Main content (header with search, filters, sort; list/grid of tasks; right drawer or modal for task detail).  
- Cards with soft shadows, rounded corners; readable spacing; responsive from mobile to desktop.  
- Clear empty states (“No tasks yet. Press N to add one.”).  
- Sticky header for filters/sort/search in the main pane.

**Command Palette (optional but preferred)**  
- Actions: create task/folder, move task, change status/priority, jump to folder, toggle theme, open Today/Overdue.

**Deliverables**  
- Production-ready project with README (setup, scripts, architecture).  
- Componentized code (FolderTree, TaskList, TaskCard, FiltersBar, TaskDetail, ActivityFeed, ThemeToggle).  
- Sample seed data.  
- Tests for key reducers/hooks (status change, filtering, sorting).

**Acceptance Criteria**  
- Create/nest folders; breadcrumb works.  
- Add/edit tasks; status/priority/due/tags reflected immediately.  
- Sort and multi-filter work together and persist in URL/query or state.  
- Sidebar toggles; theme switch persists.  
- Search is instant and scoped across title/description/tags.  
- Activity feed records status changes and added time logs.  
- Export/Import JSON fully restores state.  
- Keyboard shortcuts operate as specified; accessible for keyboard/screen readers.

**Out of Scope**  
- Multiuser auth, server sync, notifications, calendars (for now).

**Style**  
Modern, minimal, legible. Prioritize speed, clarity, and low cognitive load.
