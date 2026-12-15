export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) return Response.json({ error: "Serviço de IA não configurado no servidor." }, { status: 503 });
    const body = await request.json();
    const topic = String(body.topic || "").trim().slice(0, 500);
    const format = String(body.format || "youtube");
    const duration = String(body.duration || "3 minutos");
    if (topic.length < 4) return Response.json({ error: "Informe um tema válido." }, { status: 400 });
    const prompt = `Você é roteirista e diretor audiovisual. Crie um roteiro original em português brasileiro sobre: ${topic}.
Destino: ${format}. Duração aproximada: ${duration}.
Responda SOMENTE JSON válido, sem markdown, com este formato:
{"title":"título","hook":"abertura curta que prende atenção","narration":"texto integral da narração, natural e pronto para locução","ending":"encerramento e chamada para ação","scenes":[{"title":"nome da cena","duration":"tempo estimado","visual":"descrição específica do que deve aparecer em vídeo, com movimento e enquadramento","voiceover":"trecho exato da narração desta cena","audio":"música ou efeito sonoro sugerido"}]}
Crie entre 5 e 10 cenas, distribua a narração entre elas, mantenha coerência e evite inventar fatos. Se o tema exigir dados atuais ou precisão histórica, sinalize no roteiro pontos que precisam de checagem.`;
    const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        { role: "system", content: "Você produz roteiros audiovisuais claros, originais e bem estruturados. Responda apenas JSON válido." },
        { role: "user", content: prompt }
      ],
      max_tokens: 3800,
      temperature: 0.7
    });
    let raw = result.response || result.output_text || "";
    raw = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    const script = JSON.parse(raw);
    if (!script.title || !Array.isArray(script.scenes) || !script.narration) throw new Error("Formato de roteiro incompleto.");
    return Response.json({ script });
  } catch (error) {
    return Response.json({ error: error.message || "Erro ao gerar roteiro." }, { status: 500 });
  }
}
