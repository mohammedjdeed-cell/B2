import { isConfigured } from '../lib/claude.js';

export default (req, res) => res.status(200).json({ ki: isConfigured() });
