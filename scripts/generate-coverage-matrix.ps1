$ErrorActionPreference = 'Stop'

Set-Location (Split-Path -Parent $PSScriptRoot)

function Get-ControllerRootsByModule {
  $result = @{}
  Get-ChildItem -Path "src/modules" -Directory | ForEach-Object {
    $module = $_.Name
    $roots = @()
    Get-ChildItem -Path "$($_.FullName)/controllers" -File -Filter "*.ts" -ErrorAction SilentlyContinue | ForEach-Object {
      $content = [System.IO.File]::ReadAllText($_.FullName)
      $singleQuotePattern = "@Controller\('([^']+)'\)"
      $doubleQuotePattern = '@Controller\("([^"]+)"\)'
        Get-Content $_.FullName | ForEach-Object {
          $line = $_.Trim()
          if ($line -notlike '*@Controller(*') {
            return
          }

          if ($line -match '@Controller\(([^\)]+)\)') {
            $path = $matches[1].Trim()
            $path = $path.Trim("'").Trim('"')
            if ($path) {
              $roots += ($path -split '/')[0]
            }
  }
  return $result
}

function Get-FrontendApiRoots {
  $roots = @{}
  Get-ChildItem -Path "frontend/src" -Recurse -File | Where-Object { $_.Extension -in '.ts', '.tsx' } | ForEach-Object {
    $content = [System.IO.File]::ReadAllText($_.FullName)
    foreach ($line in ($content -split "`n")) {
      if ($line -notmatch 'apiClient\.|useApi\(|useMutation\(') {
        continue
      }

      [regex]::Matches($line, '/([a-zA-Z0-9-]+)') | ForEach-Object {
        $segment = $_.Groups[1].Value
        if ([string]::IsNullOrWhiteSpace($segment)) {
          return
        }

        if ($roots.ContainsKey($segment)) {
          $roots[$segment] += 1
        } else {
          $roots[$segment] = 1
        }
      }
    }
  }
  return $roots
}

function Normalize-RoutePath([string]$p) {
  $n = $p -replace '\\', '/'
  $n = $n -replace '^.*frontend/src/app/', ''
  $n = $n -replace '/page.tsx$', ''
  if ([string]::IsNullOrWhiteSpace($n)) { return '/' }

  $parts = @()
  foreach ($part in ($n -split '/')) {
    if ($part -match '^\(.*\)$') { continue }
    if ($part -match '^\[.*\]$') { continue }
    if ($part -eq '') { continue }
    $parts += $part
  }

  if ($parts.Count -eq 0) { return '/' }
  return '/' + ($parts -join '/')
}

function Get-FrontendRoutes {
  $routes = @()
  Get-ChildItem -Path "frontend/src/app" -Recurse -File -Filter "page.tsx" | ForEach-Object {
    $routes += (Normalize-RoutePath $_.FullName)
  }
  return @($routes | Sort-Object -Unique)
}

function Get-PrismaModels {
  $models = @()
  Get-Content "prisma/schema.prisma" | ForEach-Object {
    if ($_ -match '^model\s+([A-Za-z0-9_]+)\s+\{') {
      $models += $matches[1]
    }
  }
  return $models
}

function Get-FilesContentByScope([string]$rootPath) {
  $map = @{}
  Get-ChildItem -Path $rootPath -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -in '.ts', '.tsx' } | ForEach-Object {
    $map[$_.FullName] = [System.IO.File]::ReadAllText($_.FullName)
  }
  return $map
}

function Count-ModelRefsInTextMap($textMap, [string]$model) {
  $pattern = "\b$([regex]::Escape($model))\b"
  $total = 0
  foreach ($content in $textMap.Values) {
    $total += [regex]::Matches($content, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
  }
  return $total
}

function Count-ModelRefsInModuleMap($moduleTextMap, [string]$module, [string]$model) {
  if (-not $moduleTextMap.ContainsKey($module)) {
    return 0
  }

  $pattern = "\b$([regex]::Escape($model))\b"
  $total = 0
  foreach ($content in $moduleTextMap[$module].Values) {
    $total += [regex]::Matches($content, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
  }
  return $total
}

$controllerRootsByModule = Get-ControllerRootsByModule
$frontendApiRoots = Get-FrontendApiRoots
$frontendRoutes = Get-FrontendRoutes
$prismaModels = Get-PrismaModels

$moduleTextMap = @{}
Get-ChildItem -Path "src/modules" -Directory | ForEach-Object {
  $moduleTextMap[$_.Name] = Get-FilesContentByScope $_.FullName
}

$backendTextMap = Get-FilesContentByScope "src"
$frontendTextMap = Get-FilesContentByScope "frontend/src"

$moduleRows = @()
foreach ($module in ($controllerRootsByModule.Keys | Sort-Object)) {
  $roots = @($controllerRootsByModule[$module])

  $matchedApiRoots = @()
  foreach ($r in $roots) {
    if ($frontendApiRoots.ContainsKey($r)) {
      $matchedApiRoots += "$r($($frontendApiRoots[$r]))"
    }
  }

  $routeHints = @()
  $moduleHint = if ($module -eq 'timetable') { 'timetables' } else { $module }
  foreach ($route in $frontendRoutes) {
    if ($route -like "*/$moduleHint" -or $route -like "*/$moduleHint/*" -or $route -eq "/$moduleHint") {
      $routeHints += $route
    }
  }

      $matches = [regex]::Matches($line, '/([a-zA-Z0-9-]+)')
      foreach ($m in $matches) {
        $segment = $m.Groups[1].Value
        if ([string]::IsNullOrWhiteSpace($segment)) {
          continue
        }

        if ($roots.ContainsKey($segment)) {
          $roots[$segment] += 1
        } else {
          $roots[$segment] = 1
        }

  $moduleRows += [PSCustomObject]@{
    Module = $module
    ControllerRoots = if ($roots.Count) { $roots -join ', ' } else { '-' }
    FrontendApiRoots = if ($matchedApiRoots.Count) { $matchedApiRoots -join ', ' } else { '-' }
    FrontendRoutes = if ($routeHints.Count) { ($routeHints | Sort-Object -Unique) -join ', ' } else { '-' }
    PrismaTouchpoints = if ($topModelsText) { $topModelsText } else { '-' }
    Status = $status
  }
}

$modelRows = @()
foreach ($m in $prismaModels) {
  $backendCount = Count-ModelRefsInTextMap $backendTextMap $m
  $frontendCount = Count-ModelRefsInTextMap $frontendTextMap $m
  $modelRows += [PSCustomObject]@{
    Model = $m
    BackendCount = $backendCount
    FrontendCount = $frontendCount
  }
}

$schemaOnly = $modelRows | Where-Object { $_.BackendCount -eq 0 -and $_.FrontendCount -eq 0 } | Select-Object -ExpandProperty Model
$backendOnlyModels = $modelRows | Where-Object { $_.BackendCount -gt 0 -and $_.FrontendCount -eq 0 } | Select-Object -ExpandProperty Model

$backendRoots = @($controllerRootsByModule.Values | ForEach-Object { $_ } | Sort-Object -Unique)
$missingRoots = @()
foreach ($r in $backendRoots) {
  if (-not $frontendApiRoots.ContainsKey($r)) {
    $missingRoots += $r
  }
}

$out = @()
$out += '# Backend-Frontend-Schema Coverage Matrix'
$out += ''
$out += "Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
$out += ''
$out += '## Module Matrix'
$out += ''
$out += '| Module | Controller Roots | Frontend API Roots | Frontend Routes | Prisma Touchpoints (Top 10) | Status |'
$out += '|---|---|---|---|---|---|'
foreach ($row in $moduleRows) {
  $out += "| $($row.Module) | $($row.ControllerRoots) | $($row.FrontendApiRoots) | $($row.FrontendRoutes) | $($row.PrismaTouchpoints) | $($row.Status) |"
}
$out += ''
$out += '## Coverage Gaps'
$out += ''
$out += '### Backend Roots Missing Frontend API Usage'
if ($missingRoots.Count -eq 0) {
  $out += '- None'
} else {
  foreach ($r in ($missingRoots | Sort-Object)) { $out += "- $r" }
}
$out += ''
$out += '### Schema-Only Models (0 backend refs, 0 frontend refs)'
if ($schemaOnly.Count -eq 0) {
  $out += '- None'
} else {
  foreach ($m in ($schemaOnly | Sort-Object)) { $out += "- $m" }
}
$out += ''
$out += '### Backend-Only Models (>0 backend refs, 0 frontend refs)'
if ($backendOnlyModels.Count -eq 0) {
  $out += '- None'
} else {
  foreach ($m in ($backendOnlyModels | Sort-Object)) { $out += "- $m" }
}
$out += ''
$out += '## Model Counts'
$out += ''
$out += '| Model | Backend Count | Frontend Count |'
$out += '|---|---:|---:|'
foreach ($row in ($modelRows | Sort-Object Model)) {
  $out += "| $($row.Model) | $($row.BackendCount) | $($row.FrontendCount) |"
}

$outPath = 'docs/backend-frontend-coverage-matrix.md'
Set-Content -Path $outPath -Value $out -Encoding UTF8
Write-Host "Generated $outPath"
