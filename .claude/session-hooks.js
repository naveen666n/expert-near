#!/usr/bin/env node

const SessionManager = require('./session-manager.js');
const fs = require('fs');
const path = require('path');

class SessionHooks {
  constructor() {
    this.sessionManager = new SessionManager();
    this.currentSession = {
      todoList: [],
      modifiedFiles: [],
      conversationContext: [],
      currentTask: null,
      lastError: null,
      progress: {}
    };
    
    // Load existing session on startup
    this.loadCurrentSession();
  }

  loadCurrentSession() {
    const existingSession = this.sessionManager.loadSession();
    if (existingSession) {
      this.currentSession = { ...this.currentSession, ...existingSession };
      this.displaySessionResumeSummary(existingSession);
    }
  }

  displaySessionResumeSummary(session) {
    console.log('\n🔄 Resuming previous Claude Code session...');
    console.log(`📅 Last active: ${new Date(session.timestamp).toLocaleString()}`);
    
    if (session.currentTask) {
      console.log(`🎯 Current task: ${session.currentTask}`);
    }

    if (session.todoList && session.todoList.length > 0) {
      const completed = session.todoList.filter(t => t.status === 'completed').length;
      const inProgress = session.todoList.filter(t => t.status === 'in_progress').length;
      const pending = session.todoList.filter(t => t.status === 'pending').length;
      
      console.log(`📝 Todo list: ${completed} completed, ${inProgress} in progress, ${pending} pending`);
      
      if (inProgress > 0) {
        const currentTodo = session.todoList.find(t => t.status === 'in_progress');
        console.log(`⚡ Currently working on: ${currentTodo?.content || 'Unknown task'}`);
      }
    }

    if (session.modifiedFiles && session.modifiedFiles.length > 0) {
      console.log(`📁 Files modified: ${session.modifiedFiles.length}`);
      session.modifiedFiles.slice(0, 3).forEach(file => {
        console.log(`   - ${file}`);
      });
      if (session.modifiedFiles.length > 3) {
        console.log(`   ... and ${session.modifiedFiles.length - 3} more`);
      }
    }

    if (session.lastError) {
      console.log(`⚠️  Last error: ${session.lastError}`);
    }

    console.log('✨ Ready to continue where we left off!\n');
  }

  updateTodoList(todoList) {
    this.currentSession.todoList = todoList;
    this.saveSession();
  }

  updateCurrentTask(task) {
    this.currentSession.currentTask = task;
    this.saveSession();
  }

  addModifiedFile(filePath) {
    if (!this.currentSession.modifiedFiles.includes(filePath)) {
      this.currentSession.modifiedFiles.push(filePath);
      this.saveSession();
    }
  }

  addConversationContext(context) {
    this.currentSession.conversationContext.push({
      timestamp: new Date().toISOString(),
      ...context
    });
    
    // Keep only last 50 context entries to prevent file from growing too large
    if (this.currentSession.conversationContext.length > 50) {
      this.currentSession.conversationContext = this.currentSession.conversationContext.slice(-50);
    }
    
    this.saveSession();
  }

  setLastError(error) {
    this.currentSession.lastError = error;
    this.saveSession();
  }

  updateProgress(key, value) {
    this.currentSession.progress[key] = value;
    this.saveSession();
  }

  saveSession() {
    this.sessionManager.saveSession(this.currentSession);
  }

  clearSession() {
    this.currentSession = {
      todoList: [],
      modifiedFiles: [],
      conversationContext: [],
      currentTask: null,
      lastError: null,
      progress: {}
    };
    this.sessionManager.clearSession();
  }

  generateRestorePrompt() {
    const session = this.sessionManager.loadSession();
    if (!session) return null;

    let prompt = `I'm resuming a previous Claude Code session. Here's the context:\n\n`;
    
    if (session.currentTask) {
      prompt += `**Current Task**: ${session.currentTask}\n\n`;
    }

    if (session.todoList && session.todoList.length > 0) {
      prompt += `**Todo List**:\n`;
      session.todoList.forEach((todo, index) => {
        const status = todo.status === 'completed' ? '✅' : 
                      todo.status === 'in_progress' ? '🔄' : '⏳';
        prompt += `${index + 1}. ${status} ${todo.content}\n`;
      });
      prompt += '\n';
    }

    if (session.modifiedFiles && session.modifiedFiles.length > 0) {
      prompt += `**Modified Files**:\n`;
      session.modifiedFiles.forEach(file => {
        prompt += `- ${file}\n`;
      });
      prompt += '\n';
    }

    if (session.lastError) {
      prompt += `**Last Error**: ${session.lastError}\n\n`;
    }

    if (session.conversationContext && session.conversationContext.length > 0) {
      prompt += `**Recent Context**:\n`;
      session.conversationContext.slice(-5).forEach(context => {
        prompt += `- ${context.type || 'Action'}: ${context.description || context.message || 'No description'}\n`;
      });
      prompt += '\n';
    }

    prompt += `Please continue from where we left off. What would you like me to do next?`;
    
    return prompt;
  }
}

// Auto-hook integration - can be called by Claude Code startup
if (require.main === module) {
  const hooks = new SessionHooks();
  const command = process.argv[2];

  switch (command) {
    case 'resume':
      const prompt = hooks.generateRestorePrompt();
      if (prompt) {
        console.log(prompt);
      } else {
        console.log('No previous session to resume.');
      }
      break;

    case 'clear':
      hooks.clearSession();
      console.log('Session cleared.');
      break;

    case 'demo':
      // Demo the hook system
      hooks.updateCurrentTask('Implementing session persistence');
      hooks.updateTodoList([
        { content: 'Create session manager', status: 'completed', activeForm: 'Creating session manager' },
        { content: 'Create session hooks', status: 'in_progress', activeForm: 'Creating session hooks' },
        { content: 'Test the system', status: 'pending', activeForm: 'Testing the system' }
      ]);
      hooks.addModifiedFile('/Users/naveennallanti/Desktop/claude-projects/expert-near/.claude/session-manager.js');
      hooks.addModifiedFile('/Users/naveennallanti/Desktop/claude-projects/expert-near/.claude/session-hooks.js');
      hooks.addConversationContext({
        type: 'tool_use',
        description: 'Created session management system',
        tool: 'Write'
      });
      console.log('Demo session state saved');
      break;

    default:
      console.log(`
Claude Code Session Hooks

Commands:
  resume  - Generate resume prompt for Claude
  clear   - Clear current session
  demo    - Create demo session state

Usage:
  node session-hooks.js <command>
      `);
  }
}

module.exports = SessionHooks;