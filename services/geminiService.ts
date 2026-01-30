import { GoogleGenAI } from "@google/genai";
import { FoodItem, Participant } from "../types";

// Helper to format context for the AI
const createContextPrompt = (inventory: FoodItem[], participants: Participant[]) => {
    const stockSummary = inventory.map(i => `- ${i.nombre}: ${i.cantidad} ${i.unidad}`).join('\n');
    const participantCount = participants.length;
    
    return `
    Eres un asistente virtual útil y amable para una aplicación de gestión de la ONG "Cáritas Alimentos".
    Tu objetivo es ayudar a los voluntarios a gestionar el inventario y los participantes.
    
    Datos actuales del sistema:
    - Total participantes registrados: ${participantCount}
    - Inventario actual (Resumen):
    ${stockSummary}
    
    Responde siempre en español de España. Sé conciso y directo.
    Si te preguntan por recetas, sugiere algo basado en el inventario actual.
    Si te preguntan por gestión, explica cómo usar la app (hay pestañas de Participantes, Almacén, Reparto).
    `;
};

export const sendMessageToGemini = async (
    message: string, 
    inventory: FoodItem[], 
    participants: Participant[]
): Promise<string> => {
    try {
        const apiKey = process.env.API_KEY;
        if (!apiKey) {
            return "Error: No se ha configurado la clave API. Por favor verifica tu configuración.";
        }

        const ai = new GoogleGenAI({ apiKey });
        
        // Use a lightweight model for chat interactions
        const model = "gemini-2.5-flash"; 
        
        const systemInstruction = createContextPrompt(inventory, participants);

        const response = await ai.models.generateContent({
            model: model,
            contents: message,
            config: {
                systemInstruction: systemInstruction,
                maxOutputTokens: 300,
            }
        });

        return response.text || "Lo siento, no pude generar una respuesta.";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "Hubo un error al conectar con el asistente. Por favor intenta más tarde.";
    }
};