# One Codex job per lesson diagram, each in its own copy of figbase. Usage: run_figs.ps1 [ids...]
$codex = "$env:LOCALAPPDATA\OpenAI\Codex\bin\9e1da79431da526b\codex.exe"
$root  = "$HOME\ClaudeScratch\two-hulls-photos"
New-Item -ItemType Directory -Force "$root\figs_out","$root\figlogs","$root\figwork" | Out-Null
$tasks = Get-Content "$root\figtasks.json" -Raw | ConvertFrom-Json
$ids = @($args)
if ($ids.Count) { $tasks = $tasks | Where-Object { $ids -contains $_.id } }
$max = 4
foreach ($t in $tasks) {
  if (-not $ids.Count -and (Test-Path "$root\figs_out\$($t.id).js")) { continue }
  while (@(Get-Job -State Running).Count -ge $max) { Start-Sleep 5 }
  Start-Job -Name $t.id -ArgumentList $codex, $root, $t.id, $t.title, $t.task -ScriptBlock {
    param($codex, $root, $id, $title, $task)
    $wd = "$root\figwork\$id"
    if (Test-Path $wd) { Remove-Item $wd -Recurse -Force }
    New-Item -ItemType Directory -Force "$wd\figs" | Out-Null
    Copy-Item "$root\figbase\*" $wd
    $msg = @"
You are adding ONE extra diagram to lesson $id ("$title") of the Two Hulls sailing app.
1. Read AGENTS.md. Read lesson $id in content.js (its body text) and its existing figures in graphics.js so you do not repeat them. Read the helpers at the top of graphics.js (window.G) and the .fig theme classes in index.html.
2. Diagram to draw: $task
3. Write it to a NEW file figs/$id.js and change no other file. The file must look like this:
(function () {
  var G = window.G, tx = G.tx, ln = G.ln, ar = G.ar, box = G.box /* etc */;
  window.FIGS["$id"] = (window.FIGS["$id"] || []).concat([{ svg: G.svg(HEIGHT, "short description", BODY), cap: "One plain-English caption sentence." }]);
})();
4. Rules: viewBox width 360 (G.svg does it). Theme classes only for colour (fk, fc, fm, fsh, fla, sk, s2, sm, tl, ts, tt, cm, cp, cg, c2, cw and the others in index.html); raw colours only G.BUOY values for physical buoys and lights. Keep all text inside x 8 to 352. Labels short: at most about 34 characters per line at class tl, 44 at ts. No overlapping text. Every fact must come from the lesson text or content.js; never invent rules, numbers, place names or channels. If the diagram needs facts the lesson does not give, simplify it to what the lesson supports. Mark example numbers ILLUSTRATIVE and maps SCHEMATIC (G.nfn). Plain words for a complete beginner.
5. Run: node check_fig.js $id   Fix every FAIL and any real WARN, and run it again until it prints OK.
6. Reply with only: DONE
"@
    $msg = $msg.Replace('"', "'")
    $log = "$root\figlogs\$id.log"
    $null | & $codex exec --skip-git-repo-check --sandbox workspace-write -C $wd $msg *> $log
    if (Test-Path "$wd\figs\$id.js") { Copy-Item "$wd\figs\$id.js" "$root\figs_out\$id.js" -Force; "OK $id" } else { "FAIL $id" }
  } | Out-Null
}
Get-Job | Wait-Job | Out-Null
Get-Job | Receive-Job
Get-Job | Remove-Job
"finished: " + (Get-ChildItem "$root\figs_out\*.js").Count + " figures"
