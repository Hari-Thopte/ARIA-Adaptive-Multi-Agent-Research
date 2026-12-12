// ── ARIA CLIENT EXPORT BUILDERS (BIBTEX, MARKDOWN, DOCX, JSON) ──
(function (window) {
  function downloadBlob(content, mimeType, filename) {
    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  }

  class AriaExportersImpl {
    generateHistoryMarkdown(history, user) {
      const items = Array.isArray(history) ? history : [];
      const header = `# ARIA Research History Export\n> **Researcher:** ${user || 'DemoResearcher'} | **Total Sessions:** ${items.length} | **Exported:** ${new Date().toISOString()}\n\n---\n\n`;
      if (items.length === 0) {
        return header + '_No research sessions recorded._\n';
      }
      return header + items.map((record, idx) => `<!-- Session ${idx + 1} -->\n` + this.generateMarkdown(record)).join('\n\n---\n\n');
    }

    async exportAllHistoryMarkdown() {
      const history = await this.getHistory();
      const user = this.getActiveUser();
      const mdContent = this.generateHistoryMarkdown(history, user);
      const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8;' });
      const filename = `ARIA_Research_History_${user}_${Date.now()}.md`;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    }

    generateHistoryBibTeX(history, user) {
      const items = Array.isArray(history) ? history : [];
      const header = `% ARIA Research History BibTeX Export\n% Researcher: ${user || 'DemoResearcher'}\n% Sessions: ${items.length}\n% Exported: ${new Date().toISOString()}\n\n`;
      if (items.length === 0) {
        return header + '% No research sessions recorded.\n';
      }
      const seenKeys = new Set();
      const allEntries = [];
      items.forEach((record, rIdx) => {
        const rawBib = this.generateBibTeX(record);
        const blocks = rawBib.split(/\n\n+/).filter(Boolean);
        blocks.forEach((block) => {
          if (block.startsWith('%')) {
            allEntries.push(block);
            return;
          }
          const keyMatch = block.match(/^@\w+\{([^,]+),/);
          if (keyMatch) {
            let key = keyMatch[1];
            if (seenKeys.has(key)) {
              const uniqueKey = `${key}_${rIdx + 1}`;
              block = block.replace(/^(@\w+\{)[^,]+,/, `$1${uniqueKey},`);
              key = uniqueKey;
            }
            seenKeys.add(key);
          }
          allEntries.push(block);
        });
      });
      return header + allEntries.join('\n\n') + '\n';
    }

    async exportAllHistoryBibTeX() {
      const history = await this.getHistory();
      const user = this.getActiveUser();
      const bibContent = this.generateHistoryBibTeX(history, user);
      const blob = new Blob([bibContent], { type: 'application/x-bibtex;charset=utf-8;' });
      const filename = `ARIA_Research_History_${user}_${Date.now()}.bib`;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    }

    getModuleKnowledge(moduleId) {
      return MODULE_KNOWLEDGE[moduleId] || MODULE_KNOWLEDGE.valley;
    }

    generateBibTeX(record) {
      if (!record) return '';
      const sanitizeBib = (s) => String(s || '')
        .replace(/\\/g, '\\textbackslash{}')
        .replace(/([{}&%$#_])/g, '\\$1')
        .trim();
      const year = record.year || new Date().getFullYear();
      const citeKeyPrefix = (record.query || 'aria')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '_')
        .slice(0, 20);

      const entries = [];

      // Main synthesis bib entry
      entries.push(`@misc{aria_${citeKeyPrefix}_${year},
  title = {${sanitizeBib(record.query)}: ${sanitizeBib(record.filmTitle || 'Academic Synthesis')}},
  author = {${sanitizeBib(record.user || 'Researcher')} and ARIA Research Intelligence},
  year = {${year}},
  howpublished = {Adaptive Multi-Agent Research Archive},
  note = {Discipline: ${sanitizeBib(record.discipline || record.category || 'Interdisciplinary')}. Synthesis Model: ${sanitizeBib(record.model || 'No Verified Sources Found')}}
}`);

      // Papers bib entries
      if (Array.isArray(record.papers) && record.papers.length > 0) {
        record.papers.forEach((p, idx) => {
          const pYear = p.year || year;
          const firstAuthor = sanitizeBib((p.authors || 'Scholar').split(/[,&]/)[0]).trim().replace(/[^a-zA-Z]/g, '').toLowerCase() || 'paper';
          const pKey = `${firstAuthor}_${pYear}_${idx + 1}`;
          const isArxiv = p.link && p.link.includes('arxiv.org');
          const arxivMatch = p.link ? p.link.match(/abs\/([0-9.]+)/) : null;
          const eprint = arxivMatch ? arxivMatch[1] : '';

          if (isArxiv && eprint) {
            entries.push(`@article{${pKey},
  author = {${sanitizeBib(p.authors)}},
  title = {${sanitizeBib(p.title)}},
  year = {${pYear}},
  eprint = {${eprint}},
  archivePrefix = {arXiv},
  primaryClass = {cs.AI},
  url = {${p.link || ''}}
}`);
          } else {
            entries.push(`@article{${pKey},
  author = {${sanitizeBib(p.authors)}},
  title = {${sanitizeBib(p.title)}},
  year = {${pYear}},
  journal = {${sanitizeBib(p.tag || 'Academic Literature')}},
  url = {${p.link || ''}}
}`);
          }
        });
      } else {
        entries.push(`% No verified external citations found for this inquiry.`);
      }

      return entries.join('\n\n');
    }

    downloadBibTeX(record) {
      const bibContent = this.generateBibTeX(record);
      const filename = `${(record.filmTitle || 'ARIA_Research').replace(/[^a-zA-Z0-9_-]/g, '_')}_${(record.query || 'citations').replace(/[^a-zA-Z0-9_-]/g, '_')}.bib`;
      const blob = new Blob([bibContent], { type: 'application/x-bibtex;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    }

    // ── AUTHENTICATION & SESSIONS ──
    getAuthToken() {
      return localStorage.getItem('aria_auth_token') || '';
    }

    setAuthToken(token) {
      if (token) localStorage.setItem('aria_auth_token', token);
      else localStorage.removeItem('aria_auth_token');
    }

    generateMarkdown(record) {
      if (!record) return '';
      const cleanOverview1 = (record.overviewP1 || '').replace(/<[^>]*>/g, '');
      const cleanOverview2 = (record.overviewP2 || '').replace(/<[^>]*>/g, '');
      const cleanConcept = (record.keyConcept || '').replace(/<[^>]*>/g, '');

      const diag = record.diagram || (resolveDomainEngine(record.disciplineCode, record.discipline || record.category, record.query)?.diagram);
      const formulaTitle = diag?.formulaTitle || 'Theoretical Formulation';
      const term1Tag = diag?.fTerm1Tag || 'Term 1';
      const term1Expr = diag?.fTerm1Expr || '';
      const term1Desc = diag?.fTerm1Desc || '';
      const term2Tag = diag?.fTerm2Tag || 'Term 2';
      const term2Expr = diag?.fTerm2Expr || '';
      const term2Desc = diag?.fTerm2Desc || '';

      return `---
title: "${record.filmTitle || 'Academic Module'}"
discipline: "${record.discipline || record.category || 'Academic Research'}"
topic: "${record.query || 'Research Inquiry'}"
researcher: "${record.user || 'Researcher'}"
date: "${record.dateFormatted || ''}"
model: "${record.model || 'ARIA Research Engine'}"
---

# ${record.filmTitle || 'Academic Module'}
> **Focus Topic:** ${record.query || ''}  
> **Discipline:** ${record.discipline || record.category || ''} | **Researcher:** ${record.user || 'Researcher'} | **Date:** ${record.dateFormatted || ''}

---

## 01 / Executive Overview
${cleanOverview1}

${cleanOverview2}

### Key Mathematical Concept
> **Core Principle:** ${cleanConcept}

**Tags:** ${(record.tags || []).map(t => `\`#${t}\``).join(' ')}

---

## 02 / ${formulaTitle}
${term1Expr ? `$$${term1Expr} \\quad \\Longleftrightarrow \\quad ${term2Expr}$$` : ''}

- **${term1Tag}:** \`${term1Expr}\` — ${term1Desc}
- **${term2Tag}:** \`${term2Expr}\` — ${term2Desc}

---

## 03 / Core Concepts & Formal Definitions
| # | Concept | Rigorous Technical Definition |
|---|---|---|
${(record.concepts || []).map((c, i) => `| ${String(i + 1).padStart(2, '0')} | **${c.term}** | ${c.def} |`).join('\n')}

---

## 04 / Structured Learning Pathway
${(record.pathway || []).map(p => `- **[Step ${p.step}] (${p.tag})**: ${p.title}`).join('\n')}

---

## 05 / Academic Literature & Verified Citations
${(record.papers && record.papers.length > 0)
  ? record.papers.map((p, i) => `${i + 1}. **[${p.title}](${p.link})**  
   *Authors:* ${p.authors} (${p.year}) — *${p.tag}*  
   *Abstract:* ${p.abstract || 'Peer-reviewed academic preprint.'}
`).join('\n')
  : '> ⚠️ **No verified sources found** (arXiv unavailable or returned 0 results).'}

---

## 06 / Self-Assessment & Mastery Checklist
${(record.assessment || []).map(a => `- [ ] ${a}`).join('\n')}

---

## 07 / Quick Revision Flashcards
${(record.flashcards || []).map(f => `- **${f.term}:** ${f.def}`).join('\n')}

---
*Generated by ARIA (Adaptive Research Intelligence Agent) · All Rights Reserved.*
`;
    }

    downloadMarkdown(record) {
      const mdContent = this.generateMarkdown(record);
      const filename = `${(record.filmTitle || 'ARIA_Research').replace(/[^a-zA-Z0-9_-]/g, '_')}_${(record.query || 'notes').replace(/[^a-zA-Z0-9_-]/g, '_')}.md`;
      const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    }

    generateDocxHTML(record) {
      if (!record) return '';
      const cleanOverview1 = (record.overviewP1 || '').replace(/<[^>]*>/g, '');
      const cleanOverview2 = (record.overviewP2 || '').replace(/<[^>]*>/g, '');
      const cleanConcept = (record.keyConcept || '').replace(/<[^>]*>/g, '');
      const diag = record.diagram || {};
      const sq = record.sourceQuality || {};

      return `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
<meta charset="utf-8">
<title>${record.filmTitle || 'Academic Module'}</title>
<style>
@page { size: 8.5in 11.0in; margin: 1.0in; }
body { font-family: 'Calibri', 'Times New Roman', serif; font-size: 11pt; line-height: 1.5; color: #1e293b; }
h1 { font-size: 20pt; color: #0f172a; border-bottom: 2pt solid #0f172a; padding-bottom: 6pt; margin-bottom: 8pt; }
h2 { font-size: 14pt; color: #1e3a8a; border-bottom: 1pt solid #cbd5e1; padding-bottom: 4pt; margin-top: 18pt; margin-bottom: 8pt; }
p { margin: 6pt 0; text-align: justify; }
.meta-box { background: #f8fafc; border: 1pt solid #cbd5e1; padding: 10pt; margin-bottom: 16pt; }
.badge { display: inline-block; background: #e0e7ff; color: #3730a3; padding: 2pt 6pt; font-size: 9pt; font-weight: bold; }
table { width: 100%; border-collapse: collapse; margin: 10pt 0; }
th, td { border: 1pt solid #cbd5e1; padding: 6pt 8pt; text-align: left; font-size: 10pt; }
th { background: #f1f5f9; font-weight: bold; }
.paper-box { background: #f8fafc; border-left: 3pt solid #2563eb; padding: 8pt; margin: 8pt 0; }
.gap-box { background: #fffbeb; border-left: 3pt solid #d97706; padding: 8pt; margin: 8pt 0; }
.formula-box { background: #f1f5f9; border: 1pt solid #94a3b8; padding: 10pt; font-family: 'Consolas', monospace; text-align: center; margin: 10pt 0; }
</style>
</head>
<body>
<h1>${record.filmTitle || 'Academic Module'}</h1>
<div class="meta-box">
  <p><strong>Inquiry Topic:</strong> ${record.query || 'Academic Inquiry'}</p>
  <p><strong>Discipline:</strong> ${record.discipline || record.category || 'Interdisciplinary'}</p>
  <p><strong>Researcher:</strong> ${record.user || 'Researcher'} &nbsp;|&nbsp; <strong>Date:</strong> ${record.dateFormatted || ''}</p>
  <p><strong>Synthesized via:</strong> ${record.model || 'ARIA Research Engine'} &nbsp;|&nbsp; <strong>Quality Score:</strong> ${sq.score || 0}/100 (${sq.tier || 'Verified Preprint'})</p>
</div>

<h2>01 / Executive Analytical Overview</h2>
<p>${cleanOverview1}</p>
<p>${cleanOverview2}</p>
<div style="background:#eff6ff;border-left:3pt solid #3b82f6;padding:8pt;margin:10pt 0;">
  <strong>Core Mathematical / Conceptual Principle:</strong> ${cleanConcept}
</div>

<h2>02 / Theoretical Foundation & Mechanics</h2>
<div class="formula-box">
  <strong>${diag.formulaTitle || 'Governing Invariant'}</strong><br><br>
  ${diag.fTerm1Expr ? `<code>${diag.fTerm1Expr} &nbsp; &Longleftrightarrow &nbsp; ${diag.fTerm2Expr}</code>` : ''}
</div>
<p><strong>${diag.fTerm1Tag || 'Term 1'}:</strong> ${diag.fTerm1Desc || ''}</p>
<p><strong>${diag.fTerm2Tag || 'Term 2'}:</strong> ${diag.fTerm2Desc || ''}</p>

<h2>03 / Core Concepts & Formal Definitions</h2>
<table>
  <thead><tr><th>#</th><th>Concept</th><th>Rigorous Technical Definition</th></tr></thead>
  <tbody>
    ${(record.concepts || []).map((c, i) => `<tr><td>${i+1}</td><td><strong>${c.term}</strong></td><td>${c.def}</td></tr>`).join('')}
  </tbody>
</table>

<h2>04 / Research Frontiers & Gap Analysis</h2>
${(record.researchGaps || []).map(g => `
<div class="gap-box">
  <p><strong>[${g.category}] ${g.title}</strong> <span class="badge">${g.impact} Impact</span></p>
  <p><em>Challenge:</em> ${g.challenge}</p>
  <p><em>Opportunity:</em> ${g.opportunity}</p>
</div>
`).join('')}

<h2>05 / Academic Literature & Verified Citations</h2>
${(record.papers && record.papers.length > 0)
  ? record.papers.map((p, i) => `
<div class="paper-box">
  <p><strong>[${i+1}] ${p.title}</strong> ${p.arxivConfirmed ? '<span class="badge" style="background:#dcfce7;color:#166534;">✓ Confirmed arXiv</span>' : (p.confirmationStatus === 'unreachable' ? '<span class="badge" style="background:#f1f5f9;color:#475569;">Couldn\'t check (arXiv unreachable)</span>' : '<span class="badge" style="background:#fef3c7;color:#92400e;">Unconfirmed Reference</span>')}</p>
  <p><em>Authors:</em> ${p.authors} (${p.year}) &nbsp;|&nbsp; <em>Relevance:</em> ${p.relevanceScore || 70}% &nbsp;|&nbsp; <em>ArXiv ID:</em> ${p.arxivId || 'N/A'}</p>
  <p style="font-size:9.5pt;color:#475569;">${p.abstract || ''}</p>
  <p style="font-size:9pt;"><a href="${p.link}">${p.link}</a></p>
</div>
`).join('')
  : '<p><em>⚠️ No verified academic sources found (arXiv search returned 0 results or was unavailable).</em></p>'}

<h2>06 / Structured Learning Pathway</h2>
${(record.pathway || []).map(p => `<p><strong>Step ${p.step} [${p.tag}]:</strong> ${p.title}</p>`).join('')}

<h2>07 / Self-Assessment & Mastery Checklist</h2>
<ul>
  ${(record.assessment || []).map(a => `<li>${a}</li>`).join('')}
</ul>

<h2>08 / Quick Revision Flashcards</h2>
<table>
  <thead><tr><th>Concept / Term</th><th>Revision Summary</th></tr></thead>
  <tbody>
    ${(record.flashcards || []).map(f => `<tr><td><strong>${f.term}</strong></td><td>${f.def}</td></tr>`).join('')}
  </tbody>
</table>

<hr style="margin-top:24pt;border:0;border-top:1pt solid #cbd5e1;">
<p style="font-size:9pt;color:#94a3b8;text-align:center;">Generated by ARIA (Adaptive Research Intelligence Agent) · Academic Research Tutor</p>
</body>
</html>`;
    }

    downloadDocx(record) {
      const htmlContent = this.generateDocxHTML(record);
      const filename = `${(record.filmTitle || 'ARIA_Research').replace(/[^a-zA-Z0-9_-]/g, '_')}_${(record.query || 'notes').replace(/[^a-zA-Z0-9_-]/g, '_')}.doc`;
      const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    }
  }

  AriaExportersImpl.prototype.downloadBlob = downloadBlob;
  window.AriaExporters = new AriaExportersImpl();
})(window);
