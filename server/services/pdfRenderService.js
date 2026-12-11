import puppeteer from 'puppeteer';
import { renderResumeHtml } from '../templates/resumeTemplates.js';

export const generatePdfBuffer = async (profileData, options) => {
  let browser = null;
  try {
    const htmlContent = renderResumeHtml(profileData, options);

    browser = await puppeteer.launch({
      headless: true,
      timeout: 30000,
    });

    const page = await browser.newPage();
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on('request', (request) => request.abort());
    await page.setContent(htmlContent, { waitUntil: 'load', timeout: 15000 });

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

    return Buffer.from(pdfBuffer);
  } catch (error) {
    console.error('[Puppeteer PDF Render Error]');
    throw new Error('Failed to render resume PDF document.');
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};