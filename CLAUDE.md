# Claude Code Session Management

This project now includes an automatic session persistence system that solves the problem of losing context when Claude Code sessions expire.

## 🎯 Problem Solved
- **Session Interruptions**: When Claude Code sessions expire (typically after 5 hours), all context, todo lists, and progress is lost
- **Productivity Loss**: Users have to re-explain their context, current tasks, and where they left off
- **Manual Resume**: No way to automatically restore previous work state

## 🔧 Solution Components

### 1. Session Manager (`/.claude/session-manager.js`)
- **Automatic State Saving**: Captures session state including todo lists, modified files, current tasks, and errors
- **Backup System**: Creates timestamped backups before overwriting sessions
- **JSON Storage**: Uses structured JSON format for easy reading and debugging

### 2. Session Hooks (`/.claude/session-hooks.js`)  
- **Real-time Updates**: Hooks into Claude Code operations to update session state
- **Context Tracking**: Monitors conversation context, file modifications, and task progress
- **Resume Generation**: Creates detailed prompts to restore Claude Code context

### 3. Auto-Restore Script (`/.claude/auto-restore.sh`)
- **Startup Integration**: Automatically runs when Claude Code starts
- **Visual Feedback**: Provides clear status messages and session summaries
- **Graceful Fallback**: Handles cases where no previous session exists

### 4. CLI Interface (`/.claude/claude-session`)
- **Easy Commands**: Simple CLI for managing sessions
- **Status Checking**: View current session state and progress
- **Backup Management**: List, restore, and clean up session backups

## 🚀 Usage

### Automatic (Recommended)
The system automatically saves your session state and can restore it:

```bash
# When starting a new Claude Code session, run:
./.claude/auto-restore.sh

# Or use the CLI:
./.claude/claude-session auto-restore
```

### Manual Commands
```bash
# Save current session
./.claude/claude-session save

# Resume from previous session  
./.claude/claude-session resume

# Check session status
./.claude/claude-session status

# List available backups
./.claude/claude-session backups

# Restore from specific backup
./.claude/claude-session restore session-2024-01-15T10-30-00-000Z.json

# Clear current session
./.claude/claude-session clear
```

## 📁 File Structure
```
.claude/
├── session-manager.js     # Core session management
├── session-hooks.js       # Real-time state tracking  
├── auto-restore.sh        # Startup restoration
├── claude-session         # CLI interface
├── session.json           # Current session state
└── backups/              # Session backups
    ├── session-2024-01-15T10-30-00-000Z.json
    └── session-2024-01-15T11-45-00-000Z.json
```

## 🔄 Session Data Structure
```json
{
  "sessionId": "a1b2c3d4e5f6",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "currentTask": "Implementing user authentication",
  "todoList": [
    {
      "content": "Create login component",
      "status": "completed",
      "activeForm": "Creating login component"
    }
  ],
  "modifiedFiles": [
    "/src/components/Login.tsx",
    "/src/utils/auth.js"
  ],
  "conversationContext": [
    {
      "timestamp": "2024-01-15T10:25:00.000Z",
      "type": "tool_use",
      "description": "Created authentication service"
    }
  ],
  "lastError": null,
  "progress": {
    "authentication": "in_progress",
    "testing": "pending"
  }
}
```

## ⚡ Integration with Claude Code

### For Users
1. **Run auto-restore** when starting Claude Code sessions
2. **Use session commands** to manage your work state
3. **Check status** to see current progress anytime

### For Claude Code (Future Integration)
The system provides hooks for Claude Code to:
- Automatically save state after tool usage
- Update todo lists in real-time
- Track file modifications
- Capture error states
- Generate context-aware resume prompts

## 🧹 Maintenance

### Backup Cleanup
```bash
# Remove old backups (keeps 10 most recent)
./.claude/claude-session cleanup
```

### Session Reset
```bash
# Start fresh (creates backup first)
./.claude/claude-session clear
```

## 🎯 Benefits

1. **Zero Context Loss**: Never lose your place when sessions expire
2. **Instant Resume**: Get back to work immediately with full context
3. **Progress Tracking**: Visual todo lists and completion status
4. **Error Recovery**: Track and resume from error states  
5. **File Awareness**: Know exactly what files were modified
6. **Backup Safety**: Multiple backups prevent data loss

This system transforms Claude Code from a stateless tool into a persistent development assistant that remembers your work across sessions.