$path = "$PSScriptRoot\script.js"
$text = Get-Content -Path $path -Raw -Encoding UTF8

$text = $text.Replace("Ã‚°", "°")
$text = $text.Replace("Ã°Å¸Å¸Â¢", "🟢")
$text = $text.Replace("Ã¢Å¡Â Ã¯Â¸Â ", "⚠️ ")
$text = $text.Replace("Ã¢Å“Â¨", "✨")
$text = $text.Replace("CÃƒâ€°U", "CÉU")
$text = $text.Replace("Ã¢ËœÂ Ã¯Â¸Â ", "☁️ ")
$text = $text.Replace("MemÃƒÂ³ria", "Memória")

Set-Content -Path $path -Value $text -Encoding UTF8
Write-Host "Success!"
