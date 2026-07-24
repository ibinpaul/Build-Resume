import puppeteer from 'puppeteer';
import { renderResumeHtml } from '../templates/resumeTemplates.js';

export const generatePdfBuffer = async (profileData, options) => {
  let browser = null;
  try {
    const htmlContent = renderResumeHtml(profileData, options);

    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

    // Render A4 print format
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '12mm',
        right: '15mm',
        bottom: '12mm',
        left: '15mm',
      },
    });

    return pdfBuffer;
  } catch (error) {
    console.error('[Puppeteer PDF Render Error]:', error);
    throw new Error('Failed to render resume PDF document.');
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};