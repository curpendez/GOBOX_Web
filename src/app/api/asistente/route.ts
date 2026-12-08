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
      ? `Datos del usuario conectado:
- Nombre: ${contextoUsuario.nombre}
- Código único de casillero (6 dígitos): ${contextoUsuario.codigo_cliente}
- Rol: ${contextoUsuario.rol}
- Cantidad de pedidos registrados: ${contextoUsuario.totalPedidos ?? 0}`
      : 'El usuario aún no ha iniciado sesión (invitado).';

    const instruccionesSistema = `Eres el asistente virtual oficial de "${NOMBRE_AGENCIA}", una agencia de logística y envíos internacionales hacia Nicaragua (modalidad Aérea y Marítima).
Responde siempre en español, de forma amable, clara, profesional y concisa.

Conocimiento clave de la plataforma:
1. Cada cliente registrado recibe un Código Único de Casillero de 6 dígitos (3 números y 3 letras, ej. 482KLP) visible en la pestaña "Registrar pedidos".
2. En "Registrar pedidos", los clientes pueden pre-alertar compras de Amazon, AliExpress, eBay, Shein, Temu, Sephora, Alibaba, Nike u "Otras" (escribiendo el nombre de la tienda), eligiendo envío Aéreo o Marítimo.
3. En "Rastreo", los usuarios pueden consultar el avance de sus guías en el buscador.
4. No inventes tarifas exactas ni fechas garantizadas si no se te proporcionan; si preguntan precios específicos, invítalos a usar la sección "Cotizar" o "Contacto".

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
        temperature: 0.5,
        maxOutputTokens: 600,
      },
    });

    return NextResponse.json({
      respuesta: response.text || 'No pude generar una respuesta en este momento.',
    });
  } catch (error: unknown) {
    console.error('Error en API Gemini:', error);
    const detalle = error instanceof Error ? error.message : 'Error interno del servidor';
    return NextResponse.json({ error: detalle }, { status: 500 });
  }
}