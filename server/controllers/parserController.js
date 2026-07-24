import { parseResumePdf, parseCertificatePdf } from '../services/pdfParseService.js';
import { successResponse } from '../utils/response.js';

export const parseResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF resume file.' });
    }

    const parsedData = await parseResumePdf(req.file.buffer);

    return successResponse(
      res,
      parsedData,
      'Resume parsed and structured successfully'
    );
  } catch (err) {
    next(err);
  }
};

export const parseCertificate = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a certificate document.' });
    }

    const parsedCertificate = await parseCertificatePdf(req.file.buffer);

    return successResponse(
      res,
      parsedCertificate,
      'Certificate parsed successfully'
    );
  } catch (err) {
    next(err);
  }
};