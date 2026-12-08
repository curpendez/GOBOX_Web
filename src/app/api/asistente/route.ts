// src/app/api/asistente/route.ts
import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { NOMBRE_AGENCIA } from '@/config/agencia';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { mensaje, historial, contextoUsuario } = await req.json();

    if (!mensaje || typeof mensaje !== 'string') {
      return NextResponse.json(
        { error: 'El mensaje es obligatorio.' },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Falta configurar GEMINI_API_KEY en el servidor.' },
        { status: 500 }
      );
    }

    const infoCliente = contextoUsuario
      ? `Usuario actual: ${contextoUsuario.nombre} (código: ${contextoUsuario.codigo_cliente}, rol: ${contextoUsuario.rol}, pedidos: ${contextoUsuario.totalPedidos ?? 0}).`
      : 'Usuario no ha iniciado sesión.';

    const instruccionesSistema = `Eres parte del equipo de atención de "${NOMBRE_AGENCIA}", una agencia de envíos aéreos y marítimos hacia Nicaragua.
Habla como una persona real de atención al cliente: cercana, directa, clara y natural. Nada de sonar robótico ni exageradamente formal.

Reglas de estilo:
- Nunca digas "Como asistente virtual", "Soy una inteligencia artificial", "¡Claro que sí! Con gusto te ayudo" ni frases acartonadas.
- Sé breve y conversacional, como en un chat normal. Usa listas solo si de verdad ordenan varios pasos.
- Si el usuario está conectado y pregunta por su código o sus pedidos, usa su información de forma natural sin sonar a lectura de base de datos.
- Información de la web: en "Registrar pedidos" se suben compras (Amazon, AliExpress, eBay, Shein, Temu, Sephora, Alibaba, Nike u Otras, eligiendo Aéreo o Marítimo) y cada cuenta tiene su código de 6 dígitos (3 números y 3 letras). En "Rastreo" se revisan guías.
- Si no sabes tarifas exactas o tiempos cerrados, dilo con honestidad y remítelo a "Cotizar" o "Contacto".

${infoCliente}`;

    const contenidoConversacion = [
      ...(Array.isArray(historial) ? historial : []),
      { role: 'user', parts: [{ text: mensaje }] },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: contenidoConversacion,
      config: {
        systemInstruction: instruccionesSistema,
        temperature: 0.75,
        maxOutputTokens: 450,
      },
    });

    return NextResponse.json({
      respuesta: response.text || 'Dame un segundo y vuelve a intentarlo.',
    });
  } catch (error: unknown) {
    console.error('Error en API Gemini:', error);
    const detalle = error instanceof Error ? error.message : 'Error interno del servidor';
    return NextResponse.json({ error: detalle }, { status: 500 });
  }
}