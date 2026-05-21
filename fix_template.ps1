$path = "$PSScriptRoot\script.js"
$text = Get-Content -Path $path -Raw -Encoding UTF8

$pattern = '(?s)hubMoonIcon\.innerHTML = `<i data-lucide="\$\{mIcon\}" class="w-4 h-4 text-zinc-400".*?Passaporte"\];'

$replacement = @'
        hubMoonIcon.innerHTML = `<i data-lucide="$${mIcon}" class="w-4 h-4 text-zinc-400"></i>`;
    }
}

// Checklist Patagonia
const checklistItems = [
    "📸 Câmera + Lentes",
    "🔋 Baterias",
    "💾 Cartões",
    "🔭 Seestar S30",
    "🔋 Powerbank",
    "🧤 Luvas/Gorro",
    "🔦 Lanterna (Red)",
    "🧥 Impermeável",
    "💧 Água",
    "🛂 Passaporte"
];
'@

$text = [regex]::Replace($text, $pattern, $replacement)
Set-Content -Path $path -Value $text -Encoding UTF8
Write-Host "Success!"
