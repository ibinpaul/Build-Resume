import pdfParse from 'pdf-parse';

/**
 * Clean and normalize extracted PDF text lines
 */
const cleanText = (text) => {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
};

/**
 * Pattern-matching regex helpers
 */
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i;
const PHONE_REGEX = /(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
const LINKEDIN_REGEX = /(https?:\/\/)?(www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i;
const GITHUB_REGEX = /(https?:\/\/)?(www\.)?github\.com\/[a-zA-Z0-9_-]+/i;

/**
 * Parses raw PDF buffer and extracts structured resume entities
 */
export const parseResumePdf = async (fileBuffer) => {
  try {
    const data = await pdfParse(fileBuffer);
    const rawText = cleanText(data.text);
    const lines = rawText.split('\n').filter((l) => l.trim().length > 0);

    // 1. Extract Contact Information
    const emailMatch = rawText.match(EMAIL_REGEX);
    const phoneMatch = rawText.match(PHONE_REGEX);
    const linkedinMatch = rawText.match(LINKEDIN_REGEX);
    const githubMatch = rawText.match(GITHUB_REGEX);

    const personalInfo = {
      fullName: lines[0] || '', // First line usually contains candidate name
      email: emailMatch ? emailMatch[0] : '',
      phone: phoneMatch ? phoneMatch[0] : '',
      linkedin: linkedinMatch ? linkedinMatch[0] : '',
      github: githubMatch ? githubMatch[0] : '',
      summary: '',
    };

    // 2. Segment Sections by Heading Keywords
    const sections = {
      summary: [],
      experience: [],
      education: [],
      skills: [],
    };

    let currentSection = 'summary';

    lines.forEach((line) => {
      const lower = line.toLowerCase().trim();

      if (lower.includes('experience') || lower.includes('work history') || lower.includes('employment')) {
        currentSection = 'experience';
        return;
      }
      if (lower.includes('education') || lower.includes('academic')) {
        currentSection = 'education';
        return;
      }
      if (lower.includes('skill') || lower.includes('technologies') || lower.includes('competencies')) {
        currentSection = 'skills';
        return;
      }
      if (lower.includes('summary') || lower.includes('objective') || lower.includes('about me')) {
        currentSection = 'summary';
        return;
      }

      sections[currentSection].push(line);
    });

    personalInfo.summary = sections.summary.slice(0, 4).join(' ');

    // 3. Extract Common Tech Skill Keywords
    const commonSkills = [
      'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'Python', 'Java', 'C++',
      'PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'AWS', 'Tailwind', 'Git', 'REST API', 'GraphQL'
    ];
    
    const extractedSkills = commonSkills.filter((skill) =>
      new RegExp(`(?<![a-z0-9])${RegExp.escape(skill)}(?![a-z0-9])`, 'i').test(rawText)
    );

    return {
      personalInfo,
      rawText,
      extractedSkills,
      suggestedExperiences: sections.experience.join('\n'),
      suggestedEducation: sections.education.join('\n'),
    };
  } catch (error) {
    throw new Error(`Failed to parse PDF resume: ${error.message}`);
  }
};

/**
 * Parses uploaded Certificate documents
 */
export const parseCertificatePdf = async (fileBuffer) => {
  try {
    const data = await pdfParse(fileBuffer);
    const rawText = cleanText(data.text);

    return {
      rawText,
      parsedDate: new Date().toISOString().split('T')[0],
      source: 'pdf_parser',
    };
  } catch (error) {
    throw new Error(`Failed to parse Certificate document: ${error.message}`);
  }
};
