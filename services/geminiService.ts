import { GoogleGenAI, Type } from "@google/genai";
import { Course } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const responseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      courseName: {
        type: Type.STRING,
        description: "The full name of the course or subject.",
      },
      credits: {
        type: Type.NUMBER,
        description: "The number of credit hours or units for the course.",
      },
      grade: {
        type: Type.STRING,
        description: "The letter grade received for the course (e.g., 'A', 'B+', 'C').",
      },
    },
    required: ["courseName", "credits", "grade"],
  },
};

const systemInstruction = `You are a highly accurate and specialized data extraction AI. Your sole purpose is to analyze academic transcripts and results sheets and extract course data with 100% precision into a structured JSON format. Pay meticulous attention to detail.`;

export async function extractDataFromImage(base64Image: string, mimeType: string): Promise<Course[]> {
  const prompt = `
    From the provided image of an academic record, perform the following tasks with extreme accuracy:
    1.  Identify every individual course or subject listed.
    2.  For each course, extract these three specific pieces of information:
        - 'courseName': The complete and exact name of the course.
        - 'credits': The numerical value for the course's credits, credit hours, or units.
        - 'grade': The final letter grade awarded. Be very careful to distinguish between letters and numbers (e.g., 'O' vs '0', 'B' vs '8').

    **Extraction Rules:**
    - Exclude all non-course entries, such as headers, footers, summary rows, totals, or GPA/CGPA calculations.
    - If a course has a grade indicating failure, absence, or withdrawal (like 'RA', 'F', 'U', 'AB'), extract it as is.
    - Ensure the 'credits' value is a number.
    - Return the data as a JSON array matching the provided schema. If no courses are found, return an empty array.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: mimeType } },
          { text: prompt },
        ],
      },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
        throw new Error("The AI returned an empty response. The image might be unclear.");
    }
    
    const parsedData = JSON.parse(jsonText);
    
    if (!Array.isArray(parsedData)) {
      throw new Error("The API returned data that was not in the expected array format.");
    }

    // Filter and validate the data to ensure it matches the Course structure and has plausible values.
    const validatedCourses: Course[] = parsedData
      .filter(item => 
        item &&
        typeof item.courseName === 'string' && item.courseName.trim() !== '' &&
        typeof item.credits === 'number' && item.credits > 0 && item.credits < 20 && // Plausibility check for credits
        typeof item.grade === 'string' && item.grade.trim() !== ''
      )
      .map(item => ({
        courseName: item.courseName.trim(),
        credits: item.credits,
        grade: item.grade.trim().toUpperCase(), // Sanitize grade
      }));

    return validatedCourses;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error && error.message.includes('JSON')) {
       throw new Error("Failed to parse the response from the AI. The image may be too blurry or in an unsupported format.");
    }
    throw new Error("An error occurred while processing the image with the AI.");
  }
}