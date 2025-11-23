$rootPath = 'c:\xampp\htdocs\travelmosaic'

$files = Get-ChildItem -Path $rootPath -Recurse -Include '*.php','*.js','*.html','*.css'

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
    $originalLength = $content.Length
    
    # Remove emoji characters
    $content = $content -replace '[🎯✅✔🔄📍💰⭐🎉📤📥❌📧🚀💻🎫💳✓→←↑↓🌟]', ''
    
    # Remove single-line comments for JS and PHP files
    if ($file.Extension -eq '.js' -or $file.Extension -eq '.php') {
        # First handle inline comments at end of lines (preserve code before //)
        $lines = $content -split "`n"
        $cleanedLines = @()
        
        foreach ($line in $lines) {
            # Skip lines that are purely comments
            if ($line -match '^\s*(//|#)') {
                continue
            }
            # Remove trailing inline comments (but preserve URLs that have //)
            if ($line -match '//') {
                # Check if it's likely a comment (not a URL)
                $beforeComment = $line -split '//' | Select-Object -First 1
                if (-not ($line -like '*http://*' -or $line -like '*https://*')) {
                    $line = $beforeComment
                }
            }
            $cleanedLines += $line
        }
        $content = $cleanedLines -join "`n"
        
        # Remove multi-line comments /* */
        $content = $content -replace '/\*[\s\S]*?\*/', ''
    }
    
    # Remove HTML comments
    if ($file.Extension -eq '.html') {
        $content = $content -replace '<!--[\s\S]*?-->', ''
    }
    
    # Remove CSS comments
    if ($file.Extension -eq '.css') {
        $content = $content -replace '/\*[\s\S]*?\*/', ''
    }
    
    # Remove extra blank lines (more than 2 consecutive)
    $content = $content -replace "(\r?\n){3,}", "`n`n"
    
    # Write back if changed
    if ($content.Length -ne $originalLength) {
        Set-Content -Path $file.FullName -Value $content -Encoding UTF8 -NoNewline
        Write-Host "Cleaned: $($file.FullName) (Before: $originalLength bytes, After: $($content.Length) bytes)"
    }
}

Write-Host "Cleanup complete!"
