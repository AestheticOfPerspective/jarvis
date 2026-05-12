#!/bin/bash

JARVIS_DIR="$HOME/Projects/jarvis"
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${CYAN}"
echo "  ╔═══════════════════════════════════════════════╗"
echo "  ║     ██████╗ ██████╗ ███████╗██╗   ██╗        ║"
echo "  ║    ██╔════╝██╔═══██╗██╔════╝██║   ██║        ║"
echo "  ║    ██║     ██║   ██║█████╗  ██║   ██║        ║"
echo "  ║    ██║     ██║   ██║██╔══╝  ═██╗ ██╔╝        ║"
echo "  ║    ╚██████╗╚██████╔╝██║      ╚████╔╝         ║"
echo "  ║     ╚═════╝ ╚═════╝ ╚═╝       ╚═══╝          ║"
echo "  ╚═══════════════════════════════════════════════╝"
echo -e "${NC}"

echo -e "${YELLOW}Initializing JARVIS...${NC}"

if ! command -v node &> /dev/null; then
    echo -e "${GREEN}Installing Node.js...${NC}"
    sudo apt install -y nodejs npm
fi

cd "$JARVIS_DIR"

if [ ! -d "node_modules" ]; then
    echo -e "${GREEN}Installing dependencies...${NC}"
    npm install
fi

if ! command -v espeak-ng &> /dev/null; then
    echo -e "${GREEN}Installing TTS engine...${NC}"
    sudo apt install -y espeak-ng
fi

echo ""
echo -e "${GREEN}JARVIS Ready!${NC}"
echo "Run: node $JARVIS_DIR/core/jarvis.js"
echo ""
echo "Then start LM Studio and load a model!"
