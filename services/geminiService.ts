
import { GoogleGenAI, Type } from "@google/genai";
import { StoryboardPanelData } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SCRIPT_PARSING_MODEL = 'gemini-2.5-flash';
const IMAGE_GENERATION_MODEL = 'imagen-4.0-generate-001';

export const parseScriptToScenes = async (script: string): Promise<Omit<StoryboardPanelData, 'image_url' | 'is_generating' | 'error'>[]> => {
    try {
        const response = await ai.models.generateContent({
            model: SCRIPT_PARSING_MODEL,
            contents: `Parse the following script into a sequence of scenes for a storyboard. For each scene, provide a short description of the action and a detailed, visually rich prompt suitable for an image generation model.

            Script:
            ---
            ${script}
            ---
            `,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        scenes: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    scene_description: {
                                        type: Type.STRING,
                                        description: "A short description of the scene's action or dialogue.",
                                    },
                                    image_prompt: {
                                        type: Type.STRING,
                                        description: "A detailed visual prompt for an image generator, including character actions, setting, mood, and camera angle. Example: 'cinematic shot, a detective looking at a clue on a rainy street at night, neon lights reflecting on the wet pavement, high detail, photorealistic'.",
                                    },
                                },
                                required: ["scene_description", "image_prompt"],
                            },
                        },
                    },
                    required: ["scenes"],
                },
            },
        });

        const jsonString = response.text;
        const parsedJson = JSON.parse(jsonString);
        return parsedJson.scenes || [];
    } catch (error) {
        console.error("Error parsing script:", error);
        throw new Error("Failed to parse the script. Please check the script format and try again.");
    }
};

export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: IMAGE_GENERATION_MODEL,
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/png',
                aspectRatio: '16:9',
            },
        });
        
        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            return `data:image/png;base64,${base64ImageBytes}`;
        } else {
            throw new Error("No image was generated.");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate image for the prompt.");
    }
};
