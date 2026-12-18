#Requires -Version 5.1
# _pj_runner.ps1 —— 以 UTF-8 输出执行目标脚本
# 用法: powershell -File _pj_runner.ps1 <目标脚本> <参数...>
# 目的: 保留原生 -File 传参语义（开关参数不被当成位置参数），
#       同时把子进程的控制台输出编码强制成 UTF-8，避免中文/emoji 变问号。

try {
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
    $OutputEncoding = [System.Text.Encoding]::UTF8
    $PSDefaultParameterValues['*:Encoding'] = 'utf8'
} catch { }

if (-not $args -or $args.Count -eq 0) {
    Write-Error '缺少目标脚本路径'
    exit 2
}

$target = $args[0]
$rest   = @($args | Select-Object -Skip 1)

if (-not (Test-Path -LiteralPath $target)) {
    Write-Error "脚本不存在: $target"
    exit 2
}

$global:LASTEXITCODE = 0
try {
    & $target @rest
} catch {
    Write-Host $_.Exception.Message
    exit 1
}

$code = $LASTEXITCODE
if ($null -eq $code) { $code = 0 }
exit $code
