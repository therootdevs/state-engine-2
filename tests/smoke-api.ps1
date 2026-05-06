$base = 'http://localhost:3000/api'
$fallbackToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImIyZjY0YzZkLTFmN2QtNDllMi04ZmE4LTUwY2EzZDQzNTljZSIsImVtYWlsIjoiYWRtaW5AZ2xvYmFsZWR1LmNvbSIsImNvbXBhbnlJZCI6ImVjYTQwNjQ2LTAxYjEtNDg0YS05ZjFiLWFjYmVkYTdlNDYwYSIsImlhdCI6MTc3NTMwMjg3MSwiZXhwIjoxNzc1Mzg5MjcxfQ.itTvyF1T6lFd-VAgjbu7fhadYga7q2tdKNHtEaEICU8'
$results = @()

function Add-Result($n, $ok, $d) {
  $script:results += [pscustomobject]@{
    Name = $n
    Status = $(if ($ok) { 'PASS' } else { 'FAIL' })
    Detail = $d
  }
}

try {
  $loginBody = @{ email = 'admin@globaledu.com'; password = 'Test@1234' } | ConvertTo-Json
  $login = Invoke-RestMethod -Uri "$base/auth/login" -Method POST -ContentType 'application/json' -Body $loginBody -ErrorAction Stop
  $token = $login.data.accessToken
  Add-Result 'Auth Login' ([bool]$token) 'Token received'
} catch {
  $token = $fallbackToken
  Add-Result 'Auth Login' $false $_.Exception.Message
  Add-Result 'Auth Token Fallback' ([bool]$token) 'Using provided bearer token'
}

$h = @{ Authorization = "Bearer $token"; 'Content-Type' = 'application/json' }

try {
  $s = Invoke-RestMethod -Uri "$base/students?take=5&skip=0" -Headers $h -Method GET -ErrorAction Stop
  Add-Result 'GET /students' $true "count=$($s.data.Count)"
} catch {
  Add-Result 'GET /students' $false $_.Exception.Message
}

try {
  $a = Invoke-RestMethod -Uri "$base/attendance" -Headers $h -Method GET -ErrorAction Stop
  Add-Result 'GET /attendance' $true "count=$($a.data.Count)"
} catch {
  Add-Result 'GET /attendance' $false $_.Exception.Message
}

$branchId = $null
try {
  $b = Invoke-RestMethod -Uri "$base/academics/branches?take=1&skip=0" -Headers $h -Method GET -ErrorAction Stop
  $branchId = $b.data[0].id
  Add-Result 'GET /academics/branches' ([bool]$branchId) "branch=$branchId"
} catch {
  Add-Result 'GET /academics/branches' $false $_.Exception.Message
}

$deptCode = 'IT-SMOKE-' + (Get-Random -Minimum 100 -Maximum 999)
if ($branchId) {
  try {
    $db = @{ name = 'Smoke Dept ' + (Get-Random -Minimum 100 -Maximum 999); code = $deptCode; branchId = $branchId } | ConvertTo-Json
    $cd = Invoke-RestMethod -Uri "$base/academics/departments" -Headers $h -Method POST -Body $db -ErrorAction Stop
    Add-Result 'POST /academics/departments' $true "id=$($cd.data.id)"

    $dl = Invoke-RestMethod -Uri "$base/academics/departments?take=200&skip=0" -Headers $h -Method GET -ErrorAction Stop
    $exists = @($dl.data | Where-Object { $_.code -eq $deptCode }).Count -gt 0
    Add-Result 'Department Reflect Check' $exists "code=$deptCode"
  } catch {
    Add-Result 'POST /academics/departments' $false $_.Exception.Message
  }
}

$subCode = 'SMK-SUB-' + (Get-Random -Minimum 100 -Maximum 999)
try {
  $sb = @{ name = 'Smoke Subject ' + (Get-Random -Minimum 100 -Maximum 999); code = $subCode; credits = 3 } | ConvertTo-Json
  $cs = Invoke-RestMethod -Uri "$base/academics/subjects" -Headers $h -Method POST -Body $sb -ErrorAction Stop
  Add-Result 'POST /academics/subjects' $true "id=$($cs.data.id)"

  $sl = Invoke-RestMethod -Uri "$base/academics/subjects?take=200&skip=0" -Headers $h -Method GET -ErrorAction Stop
  $sexists = @($sl.data | Where-Object { $_.code -eq $subCode }).Count -gt 0
  Add-Result 'Subject Reflect Check' $sexists "code=$subCode"
} catch {
  Add-Result 'POST /academics/subjects' $false $_.Exception.Message
}

try {
  $email = 'smoke_student_' + (Get-Random) + '@globaledu.com'
  $ub = @{ email = $email; password = 'Test@1234'; role = 'STUDENT' } | ConvertTo-Json
  $ur = Invoke-RestMethod -Uri "$base/auth/users" -Headers $h -Method POST -Body $ub -ErrorAction Stop
  $uid = $ur.data.id

  $stb = @{ userId = $uid; registrationNo = 'SMK-' + (Get-Random -Minimum 1000 -Maximum 9999); branchId = $branchId; dateOfBirth = '2006-01-01'; gender = 'M'; studentClass = 'Smoke Class'; rollNumber = 99; admissionDate = '2026-04-01' } | ConvertTo-Json
  $sr = Invoke-RestMethod -Uri "$base/students" -Headers $h -Method POST -Body $stb -ErrorAction Stop
  Add-Result 'Create Student Flow' $true "id=$($sr.data.id)"
} catch {
  Add-Result 'Create Student Flow' $false $_.Exception.Message
}

try {
  $null = Invoke-RestMethod -Uri "$base/finance" -Headers $h -Method GET -ErrorAction Stop
  Add-Result 'GET /finance (expected fail)' $false 'unexpected success'
} catch {
  Add-Result 'GET /finance (expected fail)' $true 'failed as expected'
}

$results | Format-Table -AutoSize | Out-String
