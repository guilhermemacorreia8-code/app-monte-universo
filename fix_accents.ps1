$path = "$PSScriptRoot\script.js"
$text = Get-Content -Path $path -Raw -Encoding UTF8

function Rep {
    param([string]$target, [string]$replacement)
    $global:text = [regex]::Replace($global:text, $target, $replacement)
}

Rep '"Abertura e Alinhamento Log.*?stico \(Meet\)"' '"Abertura e Alinhamento Logístico (Meet)"'
Rep '"Confer.*?ncia de Equipamentos"' '"Conferência de Equipamentos"'
Rep '"Orienta.*?o de Instala.*?es Mobile"' '"Orientação de Instalações Mobile"'
Rep '"Configura.*?es Manuais \(C.*?mera/Celular\)"' '"Configurações Manuais (Câmera/Celular)"'
Rep '"Encerramento e D.*?vidas"' '"Encerramento e Dúvidas"'
Rep '"Pr.*?tica Diurna / Descanso"' '"Prática Diurna / Descanso"'
Rep '"Pr.*?tica Fotogr.*?fica 1"' '"Prática Fotográfica 1"'
Rep '"Pr.*?tica Fotogr.*?fica 2"' '"Prática Fotográfica 2"'
Rep '"Caminhada P.*?r do Sol"' '"Caminhada Pôr do Sol"'
Rep '"Caf.*? & An.*?lise de Imagens"' '"Café & Análise de Imagens"'
Rep '"Manh.*?"' '"Manhã"'

Rep 'innerText = ".*? DADOS ATUALIZADOS"' 'innerText = "🟢 DADOS ATUALIZADOS"'
Rep 'innerText = ".*? VENTO FORTE!"' 'innerText = "⚠️ VENTO FORTE!"'
Rep 'innerText = ".*? C.*?U LIMPO!"' 'innerText = "✨ CÉU LIMPO!"'
Rep 'innerText = ".*? Normal\."' 'innerText = "☁️ Normal."'
Rep 'innerText = ".*? Offline / Mem.*?ria"' 'innerText = "⚠️ Offline / Memória"'
Rep '>Condi.*?es excepcionais!' '>Condições excepcionais!'
Rep '>Aceit.*?vel<' '>Aceitável<'
Rep '>Imposs.*?vel\.<' '>Impossível.<'
Rep 'C.*?u fechado ou instabilidade atmosf.*?rica\.' 'Céu fechado ou instabilidade atmosférica.'
Rep 'com poss.*?veis interrup.*?es\.' 'com possíveis interrupções.'

Rep '\(.*?ltima conhecida\)' '(Última conhecida)'
Rep 'Expedi.*?o Patag.*?nia\.' 'Expedição Patagônia.'
Rep 'Amor, meu roteiro hoje na Patag.*?nia:\\n\\n' 'Amor, meu roteiro hoje na Patagônia:\n\n'
Rep '"C.*?u Escuro: Foco em Deep Sky"' '"Céu Escuro: Foco em Deep Sky"'
Rep '"Quarto: C.*?u mesclado"' '"Quarto: Céu mesclado"'
Rep 'Localiza.*?o Padr.*?o' 'Localização Padrão'
Rep 'Mem.*?ria' 'Memória'

Set-Content -Path $path -Value $text -Encoding UTF8
Write-Host "Repaired!"
