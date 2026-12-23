import { ask, endpoint } from '../lib/claude.js';
import { parseRequest, partnerRequest } from '../lib/exam.js';

export default endpoint(async (body) => ({
  text: await ask({ ...partnerRequest(parseRequest(body)), effort: 'low', maxTokens: 4000 }),
}));
