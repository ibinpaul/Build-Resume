import * as pdfRenderService from '../services/pdfRenderService.js';
import * as profileModel from '../models/profileModel.js';

export const exportResumePdf = async (req, res, next) => {
  try {
    const { template, targetRole, selectedProjectIds, primaryColor } = req.body;

    const profile = await profileModel.getFullProfileByUserId(req.user.userId);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Master profile not found.' });
    }

    const pdfBuffer = await pdfRenderService.generatePdfBuffer(profile, {
      template,
      targetRole: targetRole || 'Software Engineer',
      selectedProjectIds,
      primaryColor,
    });

    const filename = String(profile.personalInfo?.fullName || 'Resume')
      .replace(/[^a-zA-Z0-9 _-]/g, '_').slice(0, 80) || 'Resume';
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}_Tailored.pdf"`,
      'Content-Length': pdfBuffer.length,
    });

    return res.end(pdfBuffer);
  } catch (err) {
    next(err);
  }
};