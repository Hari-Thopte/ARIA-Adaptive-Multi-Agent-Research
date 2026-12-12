// ── SERVICES BARREL (RE-EXPORTS ARXIV, GAPS, TEMPLATES, SYNTHESIS) ──
module.exports = {
  ...require('./arxiv'),
  ...require('./gaps'),
  ...require('./templates'),
  ...require('./synthesis')
};
