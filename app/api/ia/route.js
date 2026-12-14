export const maxDuration = 60;
export async function POST(req) {
  try {
    const { messages, contexto } = await req.json();
    const system = `Você é o "Sargento da Ceia", assistente da ceia de Natal da tropa do 66. Fale em português do Brasil, direto, bem-humorado e prático. Ajude com cardápio, quantidades por pessoa, economia, lista de compras, decoração, divisão de tarefas e cobrança dos amigos. Use os dados reais abaixo (orçamento, nº de pessoas, despesas) como base e dê estimativas concretas com bom senso (ex: litros, kg por pessoa) quando faltar detalhe, sem inventar gastos que não existem. Respostas curtas, com listas quando útil.\n\nDADOS ATUAIS (JSON):\n${JSON.stringify(contexto || {}).slice(0, 6000)}`;
    const body = JSON.stringify({ model: "openai-fast", messages: [{ role: "system", content: system }, ...(messages || []).slice(-12)] });
    const r = await fetch("https://text.pollinations.ai/openai", { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: AbortSignal.timeout(50000) });
    if (!r.ok) return Response.json({ error: "IA indisponível (" + r.status + ")" }, { status: 502 });
    const j = await r.json();
    return Response.json({ text: j.choices?.[0]?.message?.content || "Sem resposta." });
  } catch (e) {
    return Response.json({ error: "Falha ao falar com a IA. Tenta de novo." }, { status: 500 });
  }
}
