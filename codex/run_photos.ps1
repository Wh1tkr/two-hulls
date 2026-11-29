# Generates one Codex image per lesson. Usage: run.ps1 [ids...]  (no ids = all missing)
$codex = "$env:LOCALAPPDATA\OpenAI\Codex\bin\9e1da79431da526b\codex.exe"
$root  = "$HOME\ClaudeScratch\two-hulls-photos"
$style = " Photorealistic photograph, natural light, landscape 3:2 framing. Absolutely no text, letters, numbers, logos, brand names or watermarks anywhere in the image. People only from the side or behind, no close-up faces."
New-Item -ItemType Directory -Force "$root\out","$root\logs","$root\work" | Out-Null
$items = Get-Content "$root\prompts.json" -Raw | ConvertFrom-Json
$ids = @($args)
if ($ids.Count) { $items = $items | Where-Object { $ids -contains $_.id } }
$max = 4
foreach ($it in $items) {
  if (-not $ids.Count -and (Test-Path "$root\out\$($it.id).png")) { continue }
  while (@(Get-Job -State Running).Count -ge $max) { Start-Sleep 5 }
  Start-Job -Name $it.id -ArgumentList $codex, $root, $it.id, ($it.p + $style) -ScriptBlock {
    param($codex, $root, $id, $p)
    $wd = "$root\work\$id"; New-Item -ItemType Directory -Force $wd | Out-Null
    $msg = "Use your image generation tool to create exactly ONE image from this description. Do not run commands or create files yourself. When done, reply with only the full path of the generated image file. Description: " + $p
    $log = "$root\logs\$id.log"
    $null | & $codex exec --skip-git-repo-check -C $wd $msg *> $log
    $txt = Get-Content $log -Raw
    $png = $null
    $s = [regex]::Match($txt, 'session id:\s*([0-9a-fA-F-]{36})')
    if ($s.Success) {
      $dir = "$HOME\.codex\generated_images\$($s.Groups[1].Value)"
      if (Test-Path $dir) { $png = Get-ChildItem $dir -Filter *.png | Sort-Object LastWriteTime -Descending | Select-Object -First 1 }
    }
    if (-not $png) {
      $m = [regex]::Matches($txt, '[A-Za-z]:\\[^\r\n"]*?\\generated_images\\[^\r\n"]*?\.png')
      if ($m.Count) { $png = Get-Item -LiteralPath $m[$m.Count - 1].Value -ErrorAction SilentlyContinue }
    }
    if ($png) { Copy-Item -LiteralPath $png.FullName "$root\out\$id.png" -Force; "OK $id" } else { "FAIL $id" }
  } | Out-Null
}
Get-Job | Wait-Job | Out-Null
Get-Job | Receive-Job
Get-Job | Remove-Job
"finished: " + (Get-ChildItem "$root\out\*.png").Count + " images"
