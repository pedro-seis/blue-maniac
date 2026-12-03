# Blue Maniac — Windows installer (PowerShell)
# Usage: right-click > "Run with PowerShell"  (or: .\install.ps1)
$ErrorActionPreference = "Stop"

$dest = Join-Path (spicetify path userdata).Trim() "Themes\BlueManiac"
New-Item -ItemType Directory -Force $dest | Out-Null

# copy straight into Themes\BlueManiac (no nested folder)
foreach ($f in "color.ini", "user.css", "theme.js") {
    Copy-Item (Join-Path $PSScriptRoot $f) $dest -Force
}

spicetify config current_theme BlueManiac color_scheme base
spicetify config inject_css 1 replace_colors 1 overwrite_assets 1 inject_theme_js 1
spicetify apply
Write-Host "Done! Open the avatar menu > Blue Maniac to switch color schemes." -ForegroundColor Cyan
