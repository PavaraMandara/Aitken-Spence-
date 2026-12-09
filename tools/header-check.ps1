# Dev-only helper: reports header/dropdown ink boxes in page coordinates so the
# clone can be compared with the prototype screenshots one number at a time.
param([Parameter(Mandatory = $true)][string]$Image)

Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path $Image))

function Lum($c) { 0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B }

function Ink($x0, $w, $y0, $h, $thr) {
  $minx = 9999; $maxx = -1; $miny = 9999; $maxy = -1
  for ($x = $x0; $x -lt $x0 + $w; $x++) {
    for ($y = $y0; $y -lt $y0 + $h; $y++) {
      if ($x -ge $bmp.Width -or $y -ge $bmp.Height) { continue }
      if ((Lum $bmp.GetPixel($x, $y)) -gt $thr) {
        if ($x -lt $minx) { $minx = $x }; if ($x -gt $maxx) { $maxx = $x }
        if ($y -lt $miny) { $miny = $y }; if ($y -gt $maxy) { $maxy = $y }
      }
    }
  }
  if ($maxx -lt 0) { return "none" }
  "x {0}..{1} (w {2})  y {3}..{4} (h {5})" -f $minx, $maxx, ($maxx - $minx + 1), $miny, $maxy, ($maxy - $miny + 1)
}

# nav labels, split on the horizontal gaps between them
$cols = @()
for ($x = 500; $x -lt 1024; $x++) {
  $hit = $false
  for ($y = 20; $y -le 50; $y++) {
    if ((Lum $bmp.GetPixel($x, $y)) -gt 150) { $hit = $true; break }
  }
  $cols += $hit
}
$groups = @(); $start = $null; $last = $null
for ($i = 0; $i -lt $cols.Count; $i++) {
  if ($cols[$i]) {
    if ($start -eq $null) { $start = $i }
    elseif ($i - $last -gt 15) { $groups += "$(500 + $start)..$(500 + $last) (w $($last - $start + 1))"; $start = $i }
    $last = $i
  }
}
if ($start -ne $null) { $groups += "$(500 + $start)..$(500 + $last) (w $($last - $start + 1))" }

"nav row:  " + ($groups -join "  |  ")
"logo:     $(Ink 20 250 0 76 170)"
for ($n = 0; $n -lt 4; $n++) {
  $top = 55 + $n * 20
  "menu $($n + 1):   $(Ink 528 120 $top 19 200)"
}

$bmp.Dispose()
