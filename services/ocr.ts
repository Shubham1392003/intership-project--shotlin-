import { createWorker } from "tesseract.js";
import { PDFParse } from "pdf-parse";

export interface OCRResult {
  text: string;
  confidence: number;
  metadata?: {
    pageCount: number;
    fileName?: string;
  };
}

/**
 * Parses a PDF buffer and extracts text contents.
 * Uses PDFParse class under the hood.
 */
export async function parsePdf(fileBuffer: Buffer): Promise<OCRResult> {
  try {
    const parser = new PDFParse({ data: fileBuffer });
    const result = await parser.getText();

    return {
      text: result.text || "",
      confidence: 1.0,
      metadata: {
        pageCount: result.total,
      },
    };
  } catch (error) {
    console.error("PDF Parsing Error:", error);
    throw new Error("Failed to parse PDF document.");
  }
}

/**
 * Performs Optical Character Recognition (OCR) on an image buffer.
 * Uses Tesseract.js under the hood.
 */
export async function parseImage(fileBuffer: Buffer, language: string = "eng"): Promise<OCRResult> {
  let worker = null;
  try {
    // Placeholder worker initialization and OCR processing
    worker = await createWorker(language);
    const {
      data: { text, confidence },
    } = await worker.recognize(fileBuffer);

    return {
      text: text || "",
      confidence: confidence / 100, // Normalized to 0.0 - 1.0
    };
  } catch (error) {
    console.error("OCR Processing Error:", error);
    throw new Error("Failed to perform OCR on image.");
  } finally {
    if (worker) {
      await worker.terminate();
    }
  }
}
