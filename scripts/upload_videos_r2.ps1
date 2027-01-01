# Upload all 7 AntroGeoPKN10 HD videos to Cloudflare R2 once R2 is enabled in Cloudflare Dashboard.
# Usage: powershell -ExecutionPolicy Bypass -File .\scripts\upload_videos_r2.ps1
$ErrorActionPreference = "Stop"
$Bucket = "antrogeopkn10-media"
$Root = Split-Path -Parent $PSScriptRoot
$OutDir = Join-Path $Root "video-materi-v2\output"

$Map = @(
  @{ key = "litosfer.mp4";  file = "1 - Bab 4 Dinamika Litosfer (Geografi Kelas 10 SMA).mp4" },
  @{ key = "atmosfer.mp4";  file = "2 - Bab 5 Dinamika Atmosfer (Geografi Kelas 10 SMA).mp4" },
  @{ key = "hidrosfer.mp4"; file = "3 - Bab 6 Dinamika Hidrosfer (Geografi Kelas 10 SMA).mp4" },
  @{ key = "ant-bab2.mp4";  file = "4 - Bab 2 Diferensiasi Sosial (Antropologi Kelas 10 SMA).mp4" },
  @{ key = "ant-bab3.mp4";  file = "5 - Bab 3 Stratifikasi Sosial (Antropologi Kelas 10 SMA).mp4" },
  @{ key = "pkn-bab3.mp4";  file = "6 - Bab 3 Bhinneka Tunggal Ika (Pendidikan Pancasila Kelas 10 SMA).mp4" },
  @{ key = "pkn-bab4.mp4";  file = "7 - Bab 4 NKRI dan Bela Negara (Pendidikan Pancasila Kelas 10 SMA).mp4" }
)

Push-Location (Join-Path $Root "cloudflare-quiz-api")
try {
  Write-Host "Ensuring R2 bucket '$Bucket'..."
  npx wrangler r2 bucket create $Bucket 2>$null
  foreach ($item in $Map) {
    $local = Join-Path $OutDir $item.file
    if (-not (Test-Path $local)) {
      Write-Warning "Missing: $local"
      continue
    }
    Write-Host "Uploading $($item.key)..."
    npx wrangler r2 object put "$Bucket/$($item.key)" --file "$local" --content-type "video/mp4" --remote
  }
  Write-Host "Done! Now add r2_buckets binding MEDIA_BUCKET -> $Bucket in wrangler.jsonc and run npx wrangler deploy."
} finally {
  Pop-Location
}
