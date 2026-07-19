$runtimeBin = 'C:\Users\takyi\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin'
$runtimeTools = 'C:\Users\takyi\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin'

if (-not ($env:PATH -split ';' | Where-Object { $_ -eq $runtimeBin })) {
  $env:PATH = "$runtimeBin;$runtimeTools;$env:PATH"
}

$env:Path = $env:PATH

Write-Host 'pnpm is ready in this shell.'
Write-Host 'Run: pnpm check:env'
