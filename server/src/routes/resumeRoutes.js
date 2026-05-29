import express from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth'; 
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } 
});

router.post('/analyze', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No resume uploaded' });
    }

    // 1. Determine file type and extract text accordingly
    const fileType = req.file.mimetype;
    const originalName = req.file.originalname.toLowerCase();
    let resumeText = '';

    if (fileType === 'application/pdf') {
      const pdfData = await pdfParse(req.file.buffer);
      resumeText = pdfData.text;
    } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || originalName.endsWith('.docx')) {
      const docxData = await mammoth.extractRawText({ buffer: req.file.buffer });
      resumeText = docxData.value;
    } else {
      return res.status(400).json({ success: false, message: 'Unsupported file type. Please upload a PDF or DOCX.' });
    }

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Could not read text from this document' });
    }

    // 2. Setup the AI Model
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      You are an expert technical recruiter and resume screener. 
      Read the following resume text and provide an evaluation.
      
      Resume Text:
      """
      ${resumeText}
      """
      
      Provide your response ONLY as a valid JSON object matching this exact structure, with no markdown formatting or extra text:
      {
        "score": <a number between 1 and 100 representing overall quality>,
        "strengths": ["strength 1", "strength 2", "strength 3"],
        "improvements": ["improvement 1", "improvement 2", "improvement 3"]
      }
    `;

    // 3. Ask the AI
    const result = await model.generateContent(prompt);
    const aiResponseText = result.response.text();
    
    const cleanJson = aiResponseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    // 4. Send back to frontend
    const scoreData = JSON.parse(cleanJson);
    res.status(200).json({ success: true, data: scoreData });

  } catch (error) {
    console.error('Resume analysis error:', error);
    res.status(500).json({ success: false, message: 'Failed to analyze resume. Please try again.' });
  }
});

export default router;