# Download the SDXL helper models approved on 2026-12-21 (free, local use) into the shared ComfyUI models folder,
# and the IPAdapter custom node. Skips files that already exist. Official sources only (Hugging Face h94 / xinsir, GitHub cubiq).
$ErrorActionPreference = 'Stop'
$models = Join-Path $env:LOCALAPPDATA 'Comfy-Desktop\ComfyUI-Shared\models'
$nodes  = Join-Path $env:LOCALAPPDATA 'Comfy-Desktop\ComfyUI-Shared\custom_nodes'
$git    = Join-Path $env:LOCALAPPDATA 'GitHubDesktop\app-4.0.1\resources\app\git\cmd\git.exe'
$free = (Get-PSDrive C).Free / 1GB
Write-Host ("C: free {0:N1} GB" -f $free)
if ($free -lt 10) { throw 'Less than 10 GB free on C:, stopping.' }
$files = @(
  @{ url = 'https://huggingface.co/h94/IP-Adapter/resolve/main/sdxl_models/ip-adapter-plus_sdxl_vit-h.safetensors'; out = 'ipadapter\ip-adapter-plus_sdxl_vit-h.safetensors' },
  @{ url = 'https://huggingface.co/h94/IP-Adapter/resolve/main/models/image_encoder/model.safetensors'; out = 'clip_vision\CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors' },
  @{ url = 'https://huggingface.co/xinsir/controlnet-union-sdxl-1.0/resolve/main/diffusion_pytorch_model_promax.safetensors'; out = 'controlnet\controlnet-union-sdxl-promax.safetensors' }
)
foreach ($f in $files) {
  $dst = Join-Path $models $f.out
  New-Item -ItemType Directory -Force (Split-Path $dst) | Out-Null
  if (Test-Path $dst) { Write-Host "exists: $($f.out)"; continue }
  Write-Host "downloading $($f.out) ..."
  & curl.exe -L --fail --retry 3 -o "$dst.part" $f.url
  if ($LASTEXITCODE -ne 0) { throw "download failed: $($f.url)" }
  Move-Item "$dst.part" $dst
  Write-Host ("done {0} ({1:N0} MB)" -f $f.out, ((Get-Item $dst).Length / 1MB))
}
New-Item -ItemType Directory -Force $nodes | Out-Null
$ip = Join-Path $nodes 'ComfyUI_IPAdapter_plus'
if (Test-Path $ip) { Write-Host 'exists: ComfyUI_IPAdapter_plus' } else { & $git clone --depth 1 https://github.com/cubiq/ComfyUI_IPAdapter_plus.git $ip }
Write-Host 'ALL DONE'
