#!/usr/bin/env python3
"""
Claude Code Agent Suggester
Analyzes conversation context and suggests relevant agents based on keywords and descriptions
"""

import json
import sys
import os
import re
from pathlib import Path
from typing import List, Dict, Tuple
from collections import defaultdict


def parse_agent_frontmatter(agent_path: Path) -> Dict:
    """Parse frontmatter from agent markdown file."""
    try:
        with open(agent_path, "r", encoding="utf-8") as f:
            content = f.read()
        
        # Extract frontmatter (between --- markers)
        frontmatter_match = re.match(r"^---\n(.*?)\n---\n", content, re.DOTALL)
        if not frontmatter_match:
            return None
        
        frontmatter = frontmatter_match.group(1)
        agent_info = {"name": "", "description": "", "tools": "", "model": ""}
        
        # Parse key-value pairs
        for line in frontmatter.split("\n"):
            if ":" in line:
                key, value = line.split(":", 1)
                key = key.strip()
                value = value.strip()
                if key in agent_info:
                    agent_info[key] = value
        
        # Also extract keywords from description and content
        full_content = content.lower()
        agent_info["content"] = full_content
        
        return agent_info
    except Exception as e:
        print(f"Error parsing {agent_path}: {e}", file=sys.stderr)
        return None


def load_agents(agents_dir: Path) -> List[Dict]:
    """Load all agents from the agents directory."""
    agents = []
    
    if not agents_dir.exists():
        return agents
    
    for agent_file in agents_dir.glob("*.md"):
        agent_info = parse_agent_frontmatter(agent_file)
        if agent_info:
            agents.append(agent_info)
    
    return agents


def extract_keywords(text: str) -> set:
    """Extract relevant keywords from text."""
    # Common stopwords to ignore
    stopwords = {
        "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
        "of", "with", "by", "from", "as", "is", "are", "was", "were", "be",
        "been", "being", "have", "has", "had", "do", "does", "did", "will",
        "would", "should", "could", "may", "might", "must", "can", "this",
        "that", "these", "those", "i", "you", "he", "she", "it", "we", "they",
        "what", "which", "who", "when", "where", "why", "how", "all", "each",
        "every", "both", "few", "more", "most", "other", "some", "such", "no",
        "nor", "not", "only", "own", "same", "so", "than", "too", "very",
        "just", "now", "then", "here", "there", "when", "where", "why", "how"
    }
    
    # Extract words (alphanumeric sequences)
    words = re.findall(r'\b[a-z]{3,}\b', text.lower())
    
    # Filter stopwords and return unique keywords
    keywords = {w for w in words if w not in stopwords}
    return keywords


def calculate_relevance_score(agent: Dict, context_keywords: set, recent_messages: List[str]) -> float:
    """Calculate relevance score for an agent based on context."""
    score = 0.0
    
    # Extract agent keywords from description and content
    agent_text = f"{agent.get('description', '')} {agent.get('content', '')}".lower()
    agent_keywords = extract_keywords(agent_text)
    
    # Keyword matching score
    common_keywords = context_keywords & agent_keywords
    if agent_keywords:
        keyword_score = len(common_keywords) / len(agent_keywords) * 50
        score += keyword_score
    
    # Description matching (check if context mentions agent's specialty)
    description = agent.get('description', '').lower()
    context_text = ' '.join(recent_messages).lower()
    
    # High-value keyword matches in description
    high_value_keywords = {
        'backend': ['api', 'backend', 'server', 'database', 'rest', 'graphql', 'microservice', 'endpoint'],
        'frontend': ['frontend', 'react', 'ui', 'component', 'css', 'tailwind', 'interface', 'user'],
        'code-reviewer': ['review', 'code review', 'quality', 'security', 'bug', 'fix', 'error', 'test'],
        'ui-ux-designer': ['design', 'ui', 'ux', 'interface', 'user experience', 'usability', 'layout', 'visual'],
        'prompt-engineer': ['prompt', 'llm', 'ai', 'model', 'agent', 'system prompt', 'optimization'],
        'context-manager': ['context', 'session', 'memory', 'coordination', 'multi-agent', 'workflow']
    }
    
    agent_name = agent.get('name', '').lower()
    if agent_name in high_value_keywords:
        for keyword in high_value_keywords[agent_name]:
            if keyword in context_text:
                score += 15
    
    # Check for explicit mentions
    agent_mention = f"@{agent.get('name', '')}" in context_text
    if agent_mention:
        score += 30
    
    # Check for file paths that might indicate domain
    if 'backend' in agent_name:
        if any(word in context_text for word in ['api/', 'models/', 'database', 'schema', 'migration']):
            score += 20
    elif 'frontend' in agent_name:
        if any(word in context_text for word in ['component', 'page.tsx', 'layout.tsx', 'tailwind', 'css']):
            score += 20
    
    return min(100, score)  # Cap at 100


def parse_recent_messages(transcript_path: str, max_messages: int = 20) -> List[str]:
    """Parse recent messages from transcript."""
    if not transcript_path or not os.path.exists(transcript_path):
        return []
    
    messages = []
    
    try:
        with open(transcript_path, "r", encoding="utf-8", errors="replace") as f:
            lines = f.readlines()
        
        # Get last N lines
        recent_lines = lines[-max_messages:] if len(lines) > max_messages else lines
        
        for line in reversed(recent_lines):
            try:
                data = json.loads(line.strip())
                
                # Extract user and assistant messages
                if data.get("type") == "user":
                    content = data.get("content", "")
                    if content:
                        messages.append(content)
                elif data.get("type") == "assistant":
                    message = data.get("message", {})
                    content = message.get("content", "")
                    if content:
                        messages.append(content)
                
                if len(messages) >= max_messages:
                    break
                    
            except (json.JSONDecodeError, KeyError, ValueError):
                continue
        
        return list(reversed(messages))  # Return in chronological order
        
    except Exception:
        return []


def suggest_agents(agents: List[Dict], context_keywords: set, recent_messages: List[str], top_n: int = 3) -> List[Tuple[Dict, float]]:
    """Suggest top N agents based on relevance."""
    scored_agents = []
    
    for agent in agents:
        score = calculate_relevance_score(agent, context_keywords, recent_messages)
        scored_agents.append((agent, score))
    
    # Sort by score (descending) and return top N
    scored_agents.sort(key=lambda x: x[1], reverse=True)
    return scored_agents[:top_n]


def format_suggestion(agent: Dict, score: float) -> str:
    """Format agent suggestion for display."""
    name = agent.get('name', 'unknown')
    description = agent.get('description', 'No description')
    
    # Truncate description if too long
    if len(description) > 80:
        description = description[:77] + "..."
    
    # Color based on score
    if score >= 50:
        color = "\033[32m"  # Green - highly relevant
        icon = "✨"
    elif score >= 25:
        color = "\033[33m"  # Yellow - moderately relevant
        icon = "💡"
    else:
        color = "\033[90m"  # Gray - low relevance
        icon = "💭"
    
    reset = "\033[0m"
    return f"{color}{icon} @{name}{reset} ({score:.0f}%) - {description}"


def main():
    try:
        # Read JSON input from Claude Code (if available)
        try:
            data = json.load(sys.stdin)
            transcript_path = data.get("transcript_path", "")
            workspace = data.get("workspace", {})
            project_dir = workspace.get("project_dir", "")
        except (json.JSONDecodeError, EOFError):
            # Fallback: try to find transcript from environment or default location
            transcript_path = os.environ.get("CLAUDE_TRANSCRIPT_PATH", "")
            project_dir = os.getcwd()
        
        # Determine agents directory
        if project_dir:
            agents_dir = Path(project_dir) / ".claude" / "agents"
        else:
            # Try relative to script location
            script_dir = Path(__file__).parent
            agents_dir = script_dir.parent / "agents"
        
        # Load agents
        agents = load_agents(agents_dir)
        
        if not agents:
            print("⚠️  No agents found in .claude/agents/")
            return
        
        # Parse recent messages
        recent_messages = parse_recent_messages(transcript_path)
        
        if not recent_messages:
            # If no transcript, show all agents with neutral scores
            print("💡 Available agents:")
            for agent in agents:
                print(f"   @{agent.get('name', 'unknown')} - {agent.get('description', '')[:60]}...")
            return
        
        # Extract keywords from context
        context_text = ' '.join(recent_messages)
        context_keywords = extract_keywords(context_text)
        
        # Suggest agents
        suggestions = suggest_agents(agents, context_keywords, recent_messages, top_n=3)
        
        if suggestions:
            print("🤖 Suggested agents:")
            for agent, score in suggestions:
                print(f"   {format_suggestion(agent, score)}")
        else:
            print("💭 No specific agent suggestions. Available agents:")
            for agent in agents:
                print(f"   @{agent.get('name', 'unknown')} - {agent.get('description', '')[:60]}...")
    
    except Exception as e:
        print(f"❌ Error: {str(e)}", file=sys.stderr)
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()
