import { ask, endpoint, NoAnswerError } from '../lib/claude.js';
import { FEEDBACK_SCHEMA, InputError, feedbackRequest, parseRequest } from '../lib/exam.js';

export default endpoint(async (body) => {
  const input = parseRequest(body);
  if (!input.verlauf.some((z) => z.wer === 'ich')) throw new InputError('Du hast noch nichts gesagt.');
  const text = await ask({ ...feedbackRequest(input), effort: 'medium', maxTokens: 16000, schema: FEEDBACK_SCHEMA });
  try {
    return JSON.parse(text);
  } catch {
    throw new NoAnswerError('invalid JSON');
  }
});
