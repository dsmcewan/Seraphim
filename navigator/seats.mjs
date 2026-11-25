import { readFileSync } from 'node:fs';

const seatsMap = JSON.parse(
  readFileSync(new URL('./seats.json', import.meta.url), 'utf8')
);

export const SEATS = [
  {
    id: 'eye',
    lab: 'the owner',
    does: ['decides', 'signs', 'accepts or rejects'],
    doesNot: [],
  },
  {
    id: 'claude',
    lab: 'Anthropic',
    does: ['plans', 'accepts or rejects after validation'],
    doesNot: ['implement'],
  },
  {
    id: 'codex',
    lab: 'OpenAI',
    does: ['dispatches', 'validates'],
    doesNot: [],
  },
  {
    id: 'google',
    lab: 'Google',
    does: ['implements', 'runs the research team'],
    doesNot: [],
  },
  {
    id: 'xai',
    lab: 'xAI',
    does: ['reviews adversarially'],
    doesNot: [],
  },
];

export function seatOf(boardName) {
  if (typeof boardName !== 'string') {
    return { id: 'other', group: String(boardName ?? '') };
  }
  for (const [id, names] of Object.entries(seatsMap)) {
    if (Array.isArray(names) && names.includes(boardName)) {
      return { id, group: id };
    }
  }
  return { id: 'other', group: boardName };
}
