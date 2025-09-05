param(
  [string]$urls = "http://localhost:8888/.netlify/functions/products,http://localhost:8888/.netlify/functions/services"
)

Write-Host "Running function tests against: $urls"

# Ensure node dependencies
if (-not (Test-Path "node_modules")) {
  Write-Host "Installing node dependencies (if missing)"
  npm ci
}

# Run the test script
node ".\scripts\tests\test-functions.js" --urls $urls
