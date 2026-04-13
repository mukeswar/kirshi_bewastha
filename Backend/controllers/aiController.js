const { GoogleGenerativeAI } = require("@google/generative-ai");

exports.generateDescription = async (req, res) => {
    try {
        const { text, cropName } = req.body;

        if (!text) {
            return res.status(400).json({
                success: false,
                message: "No text provided for generation / कुनै पाठ प्रदान गरिएको छैन",
            });
        }

        if (!process.env.GEMINI_API_KEY) {
            console.error("❌ GEMINI_API_KEY is missing in environment variables.");
            throw new Error("API Key missing");
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const prompt = `
        You are an expert copywriter for agricultural products in Nepal. 
        I will provide a raw voice input describing a product (which might be in mixed Nepali/English).
        
        Your task:
        1.  Analyze the input text.
        2.  Generate a professional, persistent, and sales-oriented product description.
        3.  The output MUST be in TWO sections:
            - **English Section**: Bullet points highlighting quality, freshness, origin, and benefits.
            - **Nepali Section**: Same points translated into clear, natural Nepali agricultural terms.
        4.  Use emojis where appropriate (e.g., 🌾, 🍅, 🚜).
        5.  Do not include any preamble like "Here is the description". Just give the content.

        Product Name (Context): ${cropName || "General Crop"}
        Raw Input: "${text}"
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const generatedText = response.text();

        return res.status(200).json({
            success: true,
            data: generatedText,
        });
    } catch (error) {
        console.error("Gemini API Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to generate description / वर्णन उत्पन्न गर्न असफल भयो",
        });
    }
};
