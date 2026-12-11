const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const safeColor = (value) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
  ? value : '#0f172a';

/**
 * Renders an ATS-Friendly HTML document string based on template configuration.
 */
export const renderResumeHtml = (profile, options = {}) => {
  const {
    template = 'modern',
    targetRole = 'Software Engineer',
    primaryColor: requestedColor = '#0f172a',
    selectedProjectIds = [],
  } = options;

  const primaryColor = safeColor(requestedColor);
  if (!Array.isArray(selectedProjectIds)) throw new TypeError('selectedProjectIds must be an array');
  // Filter projects if specific IDs were selected for tailoring
  const projectsToRender = selectedProjectIds.length > 0
    ? (profile.projects || []).filter((p) => selectedProjectIds.includes(p.id))
    : (profile.projects || []);

  const personal = profile.personalInfo || {};

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
      <title>${escapeHtml(personal.fullName || 'Resume')} - ${escapeHtml(targetRole)}</title>
      <style>
        @page {
          size: A4;
          margin: 12mm 15mm;
        }
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: #1e293b;
          background: #ffffff;
          line-height: 1.45;
          font-size: 10.5pt;
        }
        .header {
          border-bottom: 2px solid ${primaryColor};
          padding-bottom: 10px;
          margin-bottom: 14px;
        }
        .name {
          font-size: 22pt;
          font-weight: 800;
          color: ${primaryColor};
          letter-spacing: -0.5px;
        }
        .title {
          font-size: 11pt;
          font-weight: 600;
          color: #64748b;
          margin-top: 2px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .contact-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          font-size: 9pt;
          color: #475569;
          margin-top: 6px;
        }
        .section {
          margin-bottom: 14px;
        }
        .section-title {
          font-size: 11pt;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          color: ${primaryColor};
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 3px;
          margin-bottom: 8px;
        }
        .item-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          font-weight: 700;
          font-size: 10pt;
        }
        .item-sub {
          font-size: 9pt;
          color: #64748b;
          margin-bottom: 4px;
          font-style: italic;
        }
        ul.highlights {
          list-style-type: disc;
          padding-left: 16px;
          margin-top: 4px;
        }
        ul.highlights li {
          margin-bottom: 3px;
          font-size: 9.5pt;
          color: #334155;
        }
        .skills-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .skill-tag {
          background: #f1f5f9;
          color: #334155;
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 8.5pt;
          font-weight: 600;
        }
      </style>
    </head>
    <body>
      <!-- Header Section -->
      <div class="header">
        <div class="name">${escapeHtml(personal.fullName || 'Your Name')}</div>
        <div class="title">${escapeHtml(targetRole)}</div>
        <div class="contact-bar">
          ${personal.email ? `<span>✉ ${escapeHtml(personal.email)}</span>` : ''}
          ${personal.phone ? `<span>📱 ${escapeHtml(personal.phone)}</span>` : ''}
          ${personal.location ? `<span>📍 ${escapeHtml(personal.location)}</span>` : ''}
          ${personal.github ? `<span>🔗 github.com/${escapeHtml(personal.github)}</span>` : ''}
          ${personal.linkedin ? `<span>🔗 ${escapeHtml(personal.linkedin)}</span>` : ''}
        </div>
      </div>

      <!-- Professional Summary -->
      ${personal.summary ? `
        <div class="section">
          <div class="section-title">Professional Summary</div>
          <p style="font-size: 9.5pt; color: #334155;">${escapeHtml(personal.summary)}</p>
        </div>
      ` : ''}

      <!-- Work Experience -->
      ${(profile.experiences && profile.experiences.length > 0) ? `
        <div class="section">
          <div class="section-title">Professional Experience</div>
          ${profile.experiences.map((exp) => `
            <div style="margin-bottom: 10px;">
              <div class="item-header">
                <span>${escapeHtml(exp.role)} — <strong>${escapeHtml(exp.company)}</strong></span>
                <span style="font-size: 8.5pt; color: #64748b;">${escapeHtml(exp.startDate)} - ${escapeHtml(exp.isCurrent ? 'Present' : exp.endDate)}</span>
              </div>
              <ul class="highlights">
                ${Array.isArray(exp.highlights) ? exp.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('') : ''}
              </ul>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <!-- Featured Projects -->
      ${projectsToRender.length > 0 ? `
        <div class="section">
          <div class="section-title">Key Engineering Projects</div>
          ${projectsToRender.map((proj) => `
            <div style="margin-bottom: 8px;">
              <div class="item-header">
                <span>${escapeHtml(proj.title)}</span>
                <span style="font-size: 8.5pt; color: #64748b;">${proj.stars ? `★ ${escapeHtml(proj.stars)}` : ''}</span>
              </div>
              <p style="font-size: 9pt; color: #475569; margin: 2px 0;">${escapeHtml(proj.description)}</p>
              ${Array.isArray(proj.technologies) ? `
                <div class="skills-grid" style="margin-top: 4px;">
                  ${proj.technologies.map((t) => `<span class="skill-tag">${escapeHtml(t)}</span>`).join('')}
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      ` : ''}

      <!-- Technical Skills -->
      ${(profile.skills && profile.skills.length > 0) ? `
        <div class="section">
          <div class="section-title">Skills & Technologies</div>
          <div class="skills-grid">
            ${profile.skills.map((s) => `<span class="skill-tag">${escapeHtml(typeof s === 'string' ? s : s.name)}</span>`).join('')}
          </div>
        </div>
      ` : ''}
    </body>
    </html>
  `;
};
