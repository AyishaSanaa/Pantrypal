
export async function POST(request) {
  try {
    const { ingredients } = await request.json();

    if (!ingredients || !ingredients.trim()) {
      return Response.json(
        { error: "Please provide some ingredients." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Gemini API key is missing. Add it to .env.local." },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=" + apiKey,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are a helpful cooking assistant. Suggest 3 simple recipes using these ingredients: ${ingredients}. For each recipe give its name, ingredients needed, and short preparation steps. Use simple language and clear formatting.`
            }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: data.error?.message || "Gemini API request failed." },
        { status: response.status }
      );
    }

    const recipe = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("\n");

    if (!recipe) {
      throw new Error("No recipe suggestions were returned.");
    }

    return Response.json({ recipe });

  } catch (error) {
    return Response.json(
      { error: error.message || "Something went wrong." },
      { status: 500 }
    );
  }
}
