#!/bin/bash

# Claude Code Auto-Restore Script
# This script automatically restores session state when Claude Code starts

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
SESSION_HOOKS="$SCRIPT_DIR/session-hooks.js"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🤖 Claude Code Session Auto-Restore${NC}"
echo -e "${BLUE}=====================================${NC}"

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is required but not installed${NC}"
    exit 1
fi

# Check if session hooks exist
if [[ ! -f "$SESSION_HOOKS" ]]; then
    echo -e "${RED}❌ Session hooks not found at $SESSION_HOOKS${NC}"
    exit 1
fi

# Check for existing session
SESSION_FILE="$SCRIPT_DIR/session.json"
if [[ -f "$SESSION_FILE" ]]; then
    echo -e "${GREEN}📁 Previous session found${NC}"
    
    # Generate restore prompt
    RESTORE_PROMPT=$(node "$SESSION_HOOKS" resume)
    
    if [[ ! -z "$RESTORE_PROMPT" ]]; then
        echo -e "${YELLOW}📋 Session Restore Information:${NC}"
        echo "----------------------------------------"
        echo "$RESTORE_PROMPT"
        echo "----------------------------------------"
        echo ""
        echo -e "${GREEN}✨ Session restored successfully!${NC}"
        echo -e "${BLUE}You can now continue with your previous work.${NC}"
        echo ""
        
        # Offer to clear session
        echo -e "${YELLOW}Commands available:${NC}"
        echo "  claude-session clear    - Clear current session"
        echo "  claude-session summary  - Show session summary"
        echo "  claude-session backups  - List session backups"
        echo ""
        
        exit 0
    else
        echo -e "${YELLOW}⚠️  Session file exists but no restore data available${NC}"
    fi
else
    echo -e "${YELLOW}📝 No previous session found - starting fresh${NC}"
fi

echo -e "${GREEN}✅ Ready for new Claude Code session${NC}"
echo ""