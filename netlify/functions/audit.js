exports.handler = async (event) => {
  try {
    const { url } = JSON.parse(event.body || "{}");
    if (!url) {
      return { statusCode: 400, body: JSON.stringify({ error: "Missing url" }) };
    }

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 3000,
        messages: [{ role: "user", content: `Audit ${url} and return JSON only.` }]
      })
    });

    if (!res.ok) {
      const text = await res.text();
      return { statusCode: res.status, body: JSON.stringify({ error: text || "Claude API error" }) };
    }

    const data = await res.json();
    const text =
      data?.output?.[0]?.content?.find(c => c.type === "output_text")?.text ||
      data?.completion?.content?.[0]?.text ||
      data?.content?.[0]?.text ||
      data?.completion?.text ||
      data?.output?.[0]?.content?.text ||
      JSON.stringify(data);

    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1) {
      return { statusCode: 500, body: JSON.stringify({ error: "Unable to parse audit JSON from Claude response", raw: text }) };
    }

    const audit = JSON.parse(text.slice(start, end + 1));
    return { statusCode: 200, body: JSON.stringify({ audit }) };
  } catch (error) {
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};