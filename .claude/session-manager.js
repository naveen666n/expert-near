#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class SessionManager {
  constructor() {
    this.projectRoot = process.cwd();
    this.claudeDir = path.join(this.projectRoot, '.claude');
    this.sessionFile = path.join(this.claudeDir, 'session.json');
    this.backupDir = path.join(this.claudeDir, 'backups');
    
    this.ensureDirectories();
  }

  ensureDirectories() {
    if (!fs.existsSync(this.claudeDir)) {
      fs.mkdirSync(this.claudeDir, { recursive: true });
    }
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
  }

  generateSessionId() {
    return crypto.randomBytes(8).toString('hex');
  }

  getCurrentTimestamp() {
    return new Date().toISOString();
  }

  saveSession(sessionData) {
    try {
      // Create backup if session exists
      if (fs.existsSync(this.sessionFile)) {
        this.createBackup();
      }

      const sessionState = {
        sessionId: sessionData.sessionId || this.generateSessionId(),
        timestamp: this.getCurrentTimestamp(),
        projectRoot: this.projectRoot,
        currentTask: sessionData.currentTask || null,
        todoList: sessionData.todoList || [],
        conversationContext: sessionData.conversationContext || [],
        modifiedFiles: sessionData.modifiedFiles || [],
        lastError: sessionData.lastError || null,
        progress: sessionData.progress || {},
        environment: {
          nodeVersion: process.version,
          platform: process.platform,
          workingDirectory: process.cwd()
        }
      };

      fs.writeFileSync(this.sessionFile, JSON.stringify(sessionState, null, 2));
      console.log(`Session saved: ${sessionState.sessionId}`);
      return sessionState.sessionId;
    } catch (error) {
      console.error('Failed to save session:', error.message);
      return null;
    }
  }

  loadSession() {
    try {
      if (!fs.existsSync(this.sessionFile)) {
        return null;
      }

      const sessionData = JSON.parse(fs.readFileSync(this.sessionFile, 'utf8'));
      console.log(`Session loaded: ${sessionData.sessionId} from ${sessionData.timestamp}`);
      return sessionData;
    } catch (error) {
      console.error('Failed to load session:', error.message);
      return null;
    }
  }

  createBackup() {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupFile = path.join(this.backupDir, `session-${timestamp}.json`);
      
      if (fs.existsSync(this.sessionFile)) {
        fs.copyFileSync(this.sessionFile, backupFile);
      }
    } catch (error) {
      console.error('Failed to create backup:', error.message);
    }
  }

  clearSession() {
    try {
      if (fs.existsSync(this.sessionFile)) {
        this.createBackup();
        fs.unlinkSync(this.sessionFile);
        console.log('Session cleared');
      }
    } catch (error) {
      console.error('Failed to clear session:', error.message);
    }
  }

  listBackups() {
    try {
      const backups = fs.readdirSync(this.backupDir)
        .filter(file => file.startsWith('session-') && file.endsWith('.json'))
        .sort()
        .reverse();
      
      return backups.map(file => ({
        filename: file,
        path: path.join(this.backupDir, file),
        created: fs.statSync(path.join(this.backupDir, file)).mtime
      }));
    } catch (error) {
      console.error('Failed to list backups:', error.message);
      return [];
    }
  }

  restoreFromBackup(backupFilename) {
    try {
      const backupPath = path.join(this.backupDir, backupFilename);
      if (fs.existsSync(backupPath)) {
        fs.copyFileSync(backupPath, this.sessionFile);
        console.log(`Session restored from backup: ${backupFilename}`);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to restore from backup:', error.message);
      return false;
    }
  }

  getSessionSummary() {
    const session = this.loadSession();
    if (!session) return null;

    return {
      sessionId: session.sessionId,
      timestamp: session.timestamp,
      taskCount: session.todoList?.length || 0,
      completedTasks: session.todoList?.filter(t => t.status === 'completed').length || 0,
      modifiedFiles: session.modifiedFiles?.length || 0,
      hasError: !!session.lastError,
      currentTask: session.currentTask
    };
  }
}

// CLI interface
if (require.main === module) {
  const sessionManager = new SessionManager();
  const command = process.argv[2];

  switch (command) {
    case 'save':
      // Example usage with minimal data
      sessionManager.saveSession({
        currentTask: 'Session management implementation',
        todoList: [
          { content: 'Implement session saving', status: 'completed', activeForm: 'Implementing session saving' },
          { content: 'Implement session restoration', status: 'in_progress', activeForm: 'Implementing session restoration' }
        ]
      });
      break;

    case 'load':
      const session = sessionManager.loadSession();
      if (session) {
        console.log('Current session:', JSON.stringify(session, null, 2));
      } else {
        console.log('No session found');
      }
      break;

    case 'clear':
      sessionManager.clearSession();
      break;

    case 'summary':
      const summary = sessionManager.getSessionSummary();
      if (summary) {
        console.log('Session Summary:', JSON.stringify(summary, null, 2));
      } else {
        console.log('No session found');
      }
      break;

    case 'backups':
      const backups = sessionManager.listBackups();
      console.log('Available backups:');
      backups.forEach((backup, index) => {
        console.log(`${index + 1}. ${backup.filename} (${backup.created.toISOString()})`);
      });
      break;

    case 'restore':
      const backupFile = process.argv[3];
      if (backupFile) {
        sessionManager.restoreFromBackup(backupFile);
      } else {
        console.log('Usage: node session-manager.js restore <backup-filename>');
      }
      break;

    default:
      console.log(`
Claude Code Session Manager

Commands:
  save     - Save current session state
  load     - Load and display current session
  clear    - Clear current session (creates backup)
  summary  - Show session summary
  backups  - List available backups
  restore  - Restore from backup

Usage:
  node session-manager.js <command>
  node session-manager.js restore <backup-filename>
      `);
  }
}

module.exports = SessionManager;