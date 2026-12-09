# Dev-only helper: finds the map's cyan pin markers and reports their centres,
# so the clone's projection can be matched to the prototype.
param(
  [Parameter(Mandatory = $true)][string]$Image,
  [int]$X0 = 0, [int]$Y0 = 0, [int]$W = 0, [int]$H = 0
)

Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path $Image))
if ($W -le 0) { $W = $bmp.Width - $X0 }
if ($H -le 0) { $H = $bmp.Height - $Y0 }

$rect = New-Object System.Drawing.Rectangle(0, 0, $bmp.Width, $bmp.Height)
$data = $bmp.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$bytes = New-Object byte[] ($data.Stride * $bmp.Height)
[System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
$bmp.UnlockBits($data)
$stride = $data.Stride

# flood fill clusters of cyan pixels
$seen = New-Object 'bool[,]' $bmp.Width, $bmp.Height
$clusters = @()

function IsPin($x, $y) {
  $i = $y * $stride + $x * 4
  $b = $bytes[$i]; $g = $bytes[$i + 1]; $r = $bytes[$i + 2]
  return ($b -gt 150 -and $g -gt 90 -and $g -lt 200 -and $r -lt 110 -and ($b - $r) -gt 80)
}

for ($y = $Y0; $y -lt $Y0 + $H; $y++) {
  for ($x = $X0; $x -lt $X0 + $W; $x++) {
    if ($seen[$x, $y] -or -not (IsPin $x $y)) { continue }
    $stack = New-Object System.Collections.Stack
    $stack.Push(@($x, $y))
    $seen[$x, $y] = $true
    $n = 0; $sx = 0; $sy = 0; $minX = $x; $maxX = $x; $minY = $y; $maxY = $y
    while ($stack.Count -gt 0) {
      $p = $stack.Pop(); $px = $p[0]; $py = $p[1]
      $n++; $sx += $px; $sy += $py
      if ($px -lt $minX) { $minX = $px }; if ($px -gt $maxX) { $maxX = $px }
      if ($py -lt $minY) { $minY = $py }; if ($py -gt $maxY) { $maxY = $py }
      foreach ($d in @(@(1, 0), @(-1, 0), @(0, 1), @(0, -1))) {
        $nx = $px + $d[0]; $ny = $py + $d[1]
        if ($nx -lt $X0 -or $ny -lt $Y0 -or $nx -ge $X0 + $W -or $ny -ge $Y0 + $H) { continue }
        if ($seen[$nx, $ny] -or -not (IsPin $nx $ny)) { continue }
        $seen[$nx, $ny] = $true
        $stack.Push(@($nx, $ny))
      }
    }
    if ($n -ge 12) {
      $clusters += [pscustomobject]@{
        cx = [math]::Round($sx / $n, 1); cy = [math]::Round($sy / $n, 1)
        w = $maxX - $minX + 1; h = $maxY - $minY + 1; tipY = $maxY; px = $n
      }
    }
  }
}

Write-Output ("{0}: {1} pins" -f (Split-Path $Image -Leaf), $clusters.Count)
$clusters | Sort-Object cx | ForEach-Object {
  Write-Output ("  centre ({0,6}, {1,6})  box {2}x{3}  tip y {4}" -f $_.cx, $_.cy, $_.w, $_.h, $_.tipY)
}
