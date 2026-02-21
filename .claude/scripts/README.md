# Claude Code Scripts

## agent-suggester.py

Analizează contextul conversației și sugerează agenți relevanți din `.claude/agents/`.

### Utilizare

#### Manual (din terminal):
```bash
python3 .claude/scripts/agent-suggester.py
```

#### Din Claude Code:
- Folosește command-ul `@suggest-agents`
- Sau invocă direct scriptul când ai nevoie de sugestii

### Cum funcționează

1. **Citește agenții** din `.claude/agents/*.md`
2. **Analizează transcriptul** conversației pentru a extrage contextul
3. **Calculează relevanța** bazată pe:
   - Cuvinte cheie comune între context și descrierea agentului
   - Mențiuni explicite de agenți
   - Tipuri de fișiere modificate (backend vs frontend)
   - Pattern-uri specifice din mesaje
4. **Sugerează top 3 agenți** cu scoruri de relevanță

### Scoruri de relevanță

- **≥50%** (verde ✨) - Foarte relevant, recomandat să-l folosești
- **25-49%** (galben 💡) - Moderately relevant, poate fi util
- **<25%** (gri 💭) - Low relevance, probabil nu e necesar

### Exemple

Dacă lucrezi la un API backend:
```
🤖 Suggested agents:
   ✨ @backend-architect (85%) - Backend system architecture and API design specialist...
   💡 @code-reviewer (35%) - Expert code review specialist...
```

Dacă lucrezi la componente React:
```
🤖 Suggested agents:
   ✨ @frontend-developer (90%) - Frontend development specialist for React applications...
   ✨ @ui-ux-designer (60%) - Expert UI/UX design critic...
```

### Integrare automată (opțional)

Pentru a sugera agenți automat când contextul se schimbă semnificativ, poți adăuga în `settings.local.json`:

```json
{
  "hooks": {
    "PostMessage": [
      {
        "type": "command",
        "command": "python3 .claude/scripts/agent-suggester.py 2>/dev/null | tail -4"
      }
    ]
  }
}
```

**Notă:** Acest hook ar putea fi prea agresiv. Recomandarea este să folosești `@suggest-agents` manual când ai nevoie.
