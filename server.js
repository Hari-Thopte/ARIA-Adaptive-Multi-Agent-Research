// ── ARIA RESEARCH TUTOR: NODE.JS ENTRYPOINT ──
const http = require('http');
const { PORT } = require('./backend_node/config');
const { handleRequest } = require('./backend_node/routes');

const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 ARIA Research Tutor Server running at:`);
  console.log(`   URL: http://localhost:${PORT}`);
  console.log(`   Real Literature Search: arXiv Academic API (Active)`);
  console.log(`   Claude AI Integration: ${process.env.ANTHROPIC_API_KEY ? 'Active (Key Detected)' : 'Ready (Client Key or Offline Fallback)'}`);
  console.log(`   User Storage: data/ (Isolated per profile)`);
  console.log(`   Security: Path traversal protection, 1MB body limit`);
  console.log(`======================================================\n`);
});
