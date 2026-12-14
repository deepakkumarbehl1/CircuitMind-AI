Set-Location -LiteralPath $PSScriptRoot
$secret = Read-Host 'Enter your OpenRouter API key (hidden)' -AsSecureString
$prior = $env:OPENROUTER_API_KEY
try {
    $env:OPENROUTER_API_KEY = [System.Net.NetworkCredential]::new('', $secret).Password
    node server.js
} finally {
    $env:OPENROUTER_API_KEY = $prior
    $secret.Dispose()
}
