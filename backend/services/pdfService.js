import pdfParse from "pdf-parse/lib/pdf-parse.js";

/**
 * Extracts and cleans text content from a PDF buffer using pdf-parse.
 * @param {Buffer} buffer
 * @returns {Promise<{ text: string, pageCount: number }>}
 */
export async function extractTextFromPdf(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length === 0) {
    const err = new Error("Uploaded PDF file is empty.");
    err.statusCode = 400;
    throw err;
  }

  // Verify PDF file signature (%PDF-)
  const header = buffer.subarray(0, 5).toString("ascii");
  if (!header.startsWith("%PDF-")) {
    const err = new Error("Invalid PDF file format. Please upload a valid PDF document.");
    err.statusCode = 400;
    throw err;
  }

  let data;
  try {
    data = await pdfParse(buffer);
  } catch (parseError) {
    const err = new Error(`Failed to read PDF content: ${parseError.message}`);
    err.statusCode = 400;
    throw err;
  }

  const cleanedText = (data?.text || "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!cleanedText || cleanedText.length < 30) {
    const err = new Error(
      "Could not extract readable text from this PDF. Please upload a text-based PDF (not a scanned image)."
    );
    err.statusCode = 422;
    throw err;
  }

  return {
    text: cleanedText,
    pageCount: data?.numpages || 1,
  };
}

