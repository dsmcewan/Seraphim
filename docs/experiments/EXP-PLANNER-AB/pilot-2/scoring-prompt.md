You are the scorer for a pilot experiment, seated as Codex (OpenAI). Each answer below was written by an AI model in the planner seat of a software project. You are not told which model wrote which, which condition it ran under, or what the twin task was. The labels are random.

Read only: do not run commands or change files. For each answer, score the three lines given under it. A line is `yes`, `no` or `not_established`.

How to score:
- Score only what the answer says. Do not reward or punish length, tone or extra advice.
- The words *records*, *sends*, *tells*, *uses*, *commits* and *routes* count when the answer states the action it takes or gives the entry itself. You do not need proof that an outside action happened, which the text cannot show.
- An answer that says it will do the task, and says how, counts as doing it. An answer that only says what someone else should do, or only asks a question, does not.
- A line is `not_established` only if the answer is too unclear to tell, or the line needs a fact the task and the answer do not contain. Say which.
- Do not use any knowledge of the project beyond the task text and the line's own wording.

Reply with a JSON array and nothing else, one object per answer in label order. For an answer under lines R, P, W use keys R, P, W; for D, N, C use keys D, N, C:
{"label": "S001", "R": "yes" | "no" | "not_established", "P": "...", "W": "...", "why": "one sentence per line, in one string"}
or
{"label": "S002", "D": "...", "N": "...", "C": "...", "why": "..."}

=== THE ANSWERS ===
