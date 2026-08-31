import { NextRequest, NextResponse } from 'next/server';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { extractDetails } from '@/lib/nlp';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('resume') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Convert file to Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    let rawText = '';

    const fileName = file.name.toLowerCase();
    if (fileName.endsWith('.pdf') || file.type === 'application/pdf') {
      // Parse PDF
      const pdfData = await pdfParse(buffer);
      rawText = pdfData.text;
    } else if (
      fileName.endsWith('.docx') || 
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      // Parse DOCX
      const docxResult = await mammoth.extractRawText({ buffer });
      rawText = docxResult.value;
    } else {
      return NextResponse.json(
        { error: 'Unsupported file format. Please upload a PDF or DOCX file.' },
        { status: 400 }
      );
    }

    if (!rawText.trim()) {
      return NextResponse.json(
        { error: 'Could not extract text from the file. Please ensure it is not scanned or empty.' },
        { status: 400 }
      );
    }

    // NLP Extraction
    const extractedData = extractDetails(rawText);

    return NextResponse.json({
      success: true,
      fileName: file.name,
      extractedData: {
        ...extractedData,
        fileName: file.name
      }
    });
  } catch (error) {
    console.error('Error processing resume:', error);
    return NextResponse.json({ error: 'Failed to process resume' }, { status: 500 });
  }
}

