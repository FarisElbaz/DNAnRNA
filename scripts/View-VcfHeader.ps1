# ViewVcfHeader.ps1 - Reads much deeper to find #CHROM

$filePath = "C:\Users\elbaz\OneDrive\Documents\GitHub\DNAnRNA\Dataset\chr21_filtered.vcf.gz"

try {
    $stream = [System.IO.File]::OpenRead($filePath)
    $gzipStream = New-Object System.IO.Compression.GZipStream($stream, [System.IO.Compression.CompressionMode]::Decompress)
    $reader = New-Object System.IO.StreamReader($gzipStream)

    Write-Host "Reading header from: $filePath" -ForegroundColor Green

    $lineCount = 0
    $maxLines = 1000000  # high limit for long headers

    $foundChrom = $false

    while (-not $reader.EndOfStream -and $lineCount -lt $maxLines) {
        $line = $reader.ReadLine()
        $lineCount++

        if ($line -match "^##") {
            # Optional: comment out if too much output
            Write-Host $line
        }

        if ($line -match "^#CHROM") {
            Write-Host "`n#CHROM line found (after $lineCount lines):" -ForegroundColor Yellow
            Write-Host $line

            $sampleLine = $reader.ReadLine()
            if ($sampleLine) {
                Write-Host "`nSample names line (next after #CHROM):" -ForegroundColor Yellow
                Write-Host $sampleLine
            }
            else {
                Write-Host "No line after #CHROM (end of file?)" -ForegroundColor Red
            }
            $foundChrom = $true
            # Stop after finding it
            break
        }
    }

    if (-not $foundChrom) {
        Write-Host "`nNo #CHROM line found within $maxLines lines." -ForegroundColor Red
        Write-Host "This suggests:"
        Write-Host "  - The file is not a multi-sample VCF (single-sample or no samples)."
        Write-Host "  - Header is extremely long (>5000 lines) or malformed."
        Write-Host "  - File is corrupted or not gzipped properly."
        Write-Host "Last line read:" -ForegroundColor Yellow
        Write-Host $line
    }
    else {
        Write-Host "`nSuccess! Read $lineCount lines." -ForegroundColor Green
    }
}
catch {
    Write-Host "Error:" -ForegroundColor Red
    Write-Host $_.Exception.Message
}
finally {
    if ($reader) { $reader.Dispose() }
    if ($gzipStream) { $gzipStream.Dispose() }
    if ($stream) { $stream.Dispose() }
}