# Dev-only helper: reports ink bounding boxes inside regions of a screenshot,
# used to derive the prototype's type sizes and positions.
param(
  [Parameter(Mandatory = $true)][string]$Image,
  [Parameter(Mandatory = $true)][string]$Regions  # name,x,y,w,h,mode(light|dark);...
)

Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path $Image))
$rect = New-Object System.Drawing.Rectangle(0, 0, $bmp.Width, $bmp.Height)
$data = $bmp.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$bytes = New-Object byte[] ($data.Stride * $bmp.Height)
[System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
$bmp.UnlockBits($data)
$stride = $data.Stride

Write-Output ("image {0}x{1}" -f $bmp.Width, $bmp.Height)

foreach ($spec in $Regions.Split(';')) {
  if (-not $spec.Trim()) { continue }
  $p = $spec.Split(',')
  $name = $p[0]; $x0 = [int]$p[1]; $y0 = [int]$p[2]; $w = [int]$p[3]; $h = [int]$p[4]; $mode = $p[5]
  $thr = if ($p.Count -gt 6) { [double]$p[6] } elseif ($mode -eq 'light') { 205 } else { 110 }
  $minX = 1e9; $minY = 1e9; $maxX = -1; $maxY = -1; $count = 0
  for ($y = $y0; $y -lt $y0 + $h; $y++) {
    if ($y -lt 0 -or $y -ge $bmp.Height) { continue }
    $row = $y * $stride
    for ($x = $x0; $x -lt $x0 + $w; $x++) {
      if ($x -lt 0 -or $x -ge $bmp.Width) { continue }
      $i = $row + $x * 4
      $lum = 0.299 * $bytes[$i + 2] + 0.587 * $bytes[$i + 1] + 0.114 * $bytes[$i]
      $hit = if ($mode -eq 'light') { $lum -gt $thr } else { $lum -lt $thr }
      if ($hit) {
        $count++
        if ($x -lt $minX) { $minX = $x }
        if ($x -gt $maxX) { $maxX = $x }
        if ($y -lt $minY) { $minY = $y }
        if ($y -gt $maxY) { $maxY = $y }
      }
    }
  }
  if ($maxX -lt 0) {
    Write-Output ("{0}: no ink" -f $name)
  } else {
    Write-Output ("{0}: x {1}..{2} (w {3})  y {4}..{5} (h {6})  px {7}" -f $name, $minX, $maxX, ($maxX - $minX + 1), $minY, $maxY, ($maxY - $minY + 1), $count)
  }
}
