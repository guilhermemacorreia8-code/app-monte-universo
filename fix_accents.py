import sys

file_path = "./script.js"

with open(file_path, "r", encoding="utf-8") as f:
    text = f.read()

# Replace sequence from longest/most specific to generic
escapes = {
    "Ãƒâ€šÃ‚°C": "°C",
    "Ãƒâ€šÃ‚°": "°",
    "Ã‚°C": "°C",
    "Ã‚°": "°",
    "ÃƒÂ¡": "á",
    "ÃƒÂ©": "é",
    "ÃƒÂ­": "í",
    "ÃƒÂ³": "ó",
    "ÃƒÂº": "ú",
    "ÃƒÂ£": "ã",
    "ÃƒÂµ": "õ",
    "ÃƒÂ§": "ç",
    "ÃƒÂª": "ê",
    "ÃƒÂ¢": "â",
    "ÃƒÂ": "Ç",
    "Ãƒâ€š": "Â",
    "Ãƒâ€œ": "Ó",
    "ÃƒÂ“": "Ó",
    "ÃƒÂ": "í", # Generic í if soft-hyphen drops
    "ÃƒÂ": "Í",
    "Ãƒâ€°": "É",
    "ÃƒÂ": "Á",
    "Ã¢Å“â€¦": "✅",
    "Ã°Å¸â€\u00ad": "🔭",
    "Ã¢Â±Ã¯Â¸Â": "⏱️",
    "Ã°Å¸Å¸Â¢": "🟢",
    "Ã¢Å¡Â\u00a0Ã¯Â¸Â": "⚠️ ",
    "Ã¢Å“Â¨": "✨",
    "Ã¢ËœÂ\u00a0Ã¯Â¸Â": "☁️ ",
    "MemÃƒÂ³ria": "Memória",
    "Ã¢â€šÂ¬Ã…â€œÃƒÂ¯Ã‚Â¸Ã‚Â": "", # weird normal emoji artifact
    "Ã¢â€šÂ¬Ã…â€œ": "",
    "ÃƒÂ¯Ã‚Â¸Ã‚Â": "☁️",
    "CÃƒâ€°U": "CÉU"
}

for k, v in escapes.items():
    text = text.replace(k, v)

with open(file_path, "w", encoding="utf-8") as f:
    f.write(text)

print("Fixed")
