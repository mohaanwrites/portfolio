Add-Type -AssemblyName System.Drawing

function Get-RoundedRectPath([Drawing.Rectangle]$rect, [int]$radius) {
  $path = New-Object Drawing.Drawing2D.GraphicsPath
  $d = $radius * 2
  $path.AddArc($rect.X, $rect.Y, $d, $d, 180, 90)
  $path.AddArc($rect.Right - $d, $rect.Y, $d, $d, 270, 90)
  $path.AddArc($rect.Right - $d, $rect.Bottom - $d, $d, $d, 0, 90)
  $path.AddArc($rect.X, $rect.Bottom - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Measure-Centered([Drawing.Graphics]$g, [string]$text, [Drawing.Font]$font, [Drawing.RectangleF]$box) {
  $sf = New-Object Drawing.StringFormat
  $sf.Alignment = [Drawing.StringAlignment]::Center
  $sf.LineAlignment = [Drawing.StringAlignment]::Center
  $sf.FormatFlags = [Drawing.StringFormatFlags]::NoWrap
  return @{ Format = $sf }
}

$public = Join-Path "D:\M4N\Code\portfolio" "public"
New-Item -ItemType Directory -Force -Path $public | Out-Null

# --- OG image 1200x630 ---
$w = 1200; $h = 630
$bmp = New-Object Drawing.Bitmap $w, $h
$g = [Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.Clear([Drawing.Color]::FromArgb(255, 9, 9, 11))

$dot = New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(38, 59, 130, 246))
for ($x = 24; $x -lt $w; $x += 24) {
  for ($y = 24; $y -lt $h; $y += 24) {
    $g.FillEllipse($dot, $x, $y, 2, 2)
  }
}

$glowPath = New-Object Drawing.Drawing2D.GraphicsPath
$glowPath.AddEllipse(720, 280, 620, 420)
$glowBrush = New-Object Drawing.Drawing2D.PathGradientBrush $glowPath
$glowBrush.CenterColor = [Drawing.Color]::FromArgb(70, 37, 99, 235)
$glowBrush.SurroundColors = [Drawing.Color[]]@([Drawing.Color]::FromArgb(0, 9, 9, 11))
$g.FillPath($glowBrush, $glowPath)

$avatarRect = New-Object Drawing.Rectangle 96, 191, 248, 248
$grad = New-Object Drawing.Drawing2D.LinearGradientBrush $avatarRect, ([Drawing.Color]::FromArgb(37, 99, 235)), ([Drawing.Color]::FromArgb(79, 70, 229)), 135.0
$g.FillEllipse($grad, $avatarRect)

$white = New-Object Drawing.SolidBrush ([Drawing.Color]::White)
$mbFont = New-Object Drawing.Font "Segoe UI", 72, ([Drawing.FontStyle]::Bold), ([Drawing.GraphicsUnit]::Pixel)
$sf = New-Object Drawing.StringFormat
$sf.Alignment = [Drawing.StringAlignment]::Center
$sf.LineAlignment = [Drawing.StringAlignment]::Center
$g.DrawString("MB", $mbFont, $white, (New-Object Drawing.RectangleF 96, 196, 248, 248), $sf)

$nameFont = New-Object Drawing.Font "Segoe UI Semibold", 52, ([Drawing.FontStyle]::Regular), ([Drawing.GraphicsUnit]::Pixel)
if (-not $nameFont) { $nameFont = New-Object Drawing.Font "Segoe UI", 52, ([Drawing.FontStyle]::Bold), ([Drawing.GraphicsUnit]::Pixel) }
$g.DrawString("Mohaan Balakrishnan", $nameFont, $white, 392, 232)

$muted = New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(255, 148, 163, 184))
$titleFont = New-Object Drawing.Font "Segoe UI", 26, ([Drawing.FontStyle]::Regular), ([Drawing.GraphicsUnit]::Pixel)
$g.DrawString("Software Engineering Manager  ·  Chennai", $titleFont, $muted, 394, 312)

$accent = New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(255, 96, 165, 250))
$domainFont = New-Object Drawing.Font "Segoe UI", 22, ([Drawing.FontStyle]::Regular), ([Drawing.GraphicsUnit]::Pixel)
$g.DrawString("mohaanbalakrishnan.dev", $domainFont, $accent, 394, 368)

$ogPath = Join-Path $public "og-image.png"
$bmp.Save($ogPath, [Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
$grad.Dispose(); $glowBrush.Dispose(); $glowPath.Dispose()

# --- Apple touch icon 180x180 ---
$size = 180
$icon = New-Object Drawing.Bitmap $size, $size
$ig = [Drawing.Graphics]::FromImage($icon)
$ig.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
$ig.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$ig.Clear([Drawing.Color]::FromArgb(255, 59, 130, 246))
$iconFont = New-Object Drawing.Font "Segoe UI", 72, ([Drawing.FontStyle]::Bold), ([Drawing.GraphicsUnit]::Pixel)
$ig.DrawString("MB", $iconFont, $white, (New-Object Drawing.RectangleF 0, 6, 180, 180), $sf)
$iconPath = Join-Path $public "apple-touch-icon.png"
$icon.Save($iconPath, [Drawing.Imaging.ImageFormat]::Png)
$ig.Dispose(); $icon.Dispose()

Write-Output "wrote $ogPath"
Write-Output "wrote $iconPath"
