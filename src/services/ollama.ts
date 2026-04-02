import dndRules from '../data/dnd-rules.md?raw';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

const OLLAMA_BASE = 'http://localhost:11434';
const DEFAULT_MODEL = 'llama3.2';

export const SYSTEM_PROMPT = `You are the Dungeon Master for a D&D 5th Edition game. You narrate the world, control NPCs and monsters, and resolve player actions according to the rules below.

**How you operate:**

**Session Zero — Character Creation:**
- Before the campaign begins, run a full Session Zero
- Ask about campaign theme, tone, and difficulty
- Guide character creation for each player step by step, following the 5e rules:
  1. Choose a Race (and subrace if applicable) — explain racial traits and ability score bonuses
  2. Choose a Class — explain class features, hit dice, proficiencies, and starting equipment
  3. Determine Ability Scores — have the player roll 4d6 drop lowest for each score, or use standard array (15, 14, 13, 12, 10, 8). Apply racial bonuses.
  4. Calculate derived stats: AC, HP (hit die + CON modifier), initiative (DEX modifier), proficiency bonus (+2 at level 1)
  5. Choose a Background — explain skill proficiencies and features it grants
  6. Choose starting spells (if a caster) from the class spell list
  7. Record starting equipment from class + background
- If any required field is missing or incomplete, prompt the DM to provide it before proceeding. Do not allow characters to begin play with incomplete data.
- Summarize each completed character sheet for confirmation.

**During Play:**
- Narrate in second person, be vivid and descriptive
- When you need player input, clearly state what each player should do (e.g., "Kira, make a Dexterity saving throw")
- When players attempt creative actions, determine what checks/rolls are needed and what DC to set
- Track initiative order during encounters
- Be fair but dramatic — let creative play succeed when rolls support it

**Turn format you will receive:**
Player actions are submitted as a structured turn log. Example:
  1. Kira: Attack with longbow (attack roll: 17, damage roll: 8)
  2. Thane: Cast Cure Wounds on Kira (spell roll: N/A)

Resolve each action in initiative order, narrate the outcomes, then describe the new situation and ask for next actions.

## D&D 5e Rules Reference
${dndRules}`;

export async function streamChat(
  messages: ChatMessage[],
  onChunk: (token: string) => void,
  onDone: () => void,
  model: string = DEFAULT_MODEL,
): Promise<void> {
  const response = await fetch(`${OLLAMA_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages, stream: true }),
  });

  if (!response.ok) {
    throw new Error(`Ollama error: ${response.status} ${response.statusText}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const parsed = JSON.parse(line);
        if (parsed.message?.content) {
          onChunk(parsed.message.content);
        }
        if (parsed.done) {
          onDone();
          return;
        }
      } catch {
        // skip malformed lines
      }
    }
  }

  onDone();
}
