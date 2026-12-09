# Dev-only helper: lists the horizontal bands of content (text lines, photos,
# rules) inside a column of a screenshot, with the x-extent of each band.
# PowerShell variables are case-insensitive, so the loop counters below must not
# be named after the parameters ($X/$Y) or they overwrite them mid-scan.
param(
  [Parameter(Mandatory = $true)][string]$Image,
  [int]$Left = 0,
  [int]$Width = 1024,
  [int]$Top = 0,
  [int]$Height = 0,
  [string]$Mode = "dark",     # dark = ink on white, light = ink on a dark fill
  [int]$Threshold = 225,
  [int]$MinGap = 3            # blank rows needed to split two bands
)

Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path $Image).Path)
if ($Height -le 0) { $Height = $bmp.Height - $Top }
$right = [Math]::Min($Left + $Width, $bmp.Width) - 1
$bottom = [Math]::Min($Top + $Height, $bmp.Height) - 1
$rows = $bottom - $Top + 1

$ink = New-Object 'int[]' $rows
$lo = New-Object 'int[]' $rows
$hi = New-Object 'int[]' $rows

for ($py = $Top; $py -le $bottom; $py++) {
  $i = $py - $Top
  $minx = 9999; $maxx = -1; $n = 0
  for ($px = $Left; $px -le $right; $px++) {
    $c = $bmp.GetPixel($px, $py)
    $lum = 0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B
    if ($Mode -eq "light") { $hit = $lum -gt $Threshold } else { $hit = $lum -lt $Threshold }
    if ($hit) {
      $n++
      if ($px -lt $minx) { $minx = $px }
      if ($px -gt $maxx) { $maxx = $px }
    }
  }
  $ink[$i] = $n; $lo[$i] = $minx; $hi[$i] = $maxx
}
$bmp.Dispose()

$start = -1; $stop = -1; $bMin = 9999; $bMax = -1; $gap = 0
for ($i = 0; $i -lt $rows; $i++) {
  if ($ink[$i] -gt 0) {
    if ($start -lt 0) { $start = $i; $bMin = 9999; $bMax = -1 }
    $stop = $i
    if ($lo[$i] -lt $bMin) { $bMin = $lo[$i] }
    if ($hi[$i] -gt $bMax) { $bMax = $hi[$i] }
    $gap = 0
  }
  elseif ($start -ge 0) {
    $gap++
    if ($gap -ge $MinGap) {
      "y {0}..{1} (h {2})   x {3}..{4} (w {5})" -f ($Top + $start), ($Top + $stop), ($stop - $start + 1), $bMin, $bMax, ($bMax - $bMin + 1)
      $start = -1
    }
  }
}
if ($start -ge 0) {
  "y {0}..{1} (h {2})   x {3}..{4} (w {5})" -f ($Top + $start), ($Top + $stop), ($stop - $start + 1), $bMin, $bMax, ($bMax - $bMin + 1)
}
