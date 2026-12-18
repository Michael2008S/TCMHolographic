#!/bin/zsh
set -eu
cd "$(dirname "$0")"
if [[ ! -f desktop/mac-distribution.mjs ]]; then
  cd ..
fi
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  echo "请先安装 Apple 芯片版 Node.js 22.12 或更新版本。"
  exit 1
fi
tool=desktop/mac-distribution.mjs
if [[ -f .work/mac-notary/receipt.json ]]; then
  echo "检测到已提交的公证回执，将继续查询，不重复提交。"
  node "$tool" resume
  exit
fi
echo "观络 · Apple 芯片 Mac 开发者签名工具"
echo "1  证书和公证凭据检查"
echo "2  纯本地版离线演练"
echo "3  DeepSeek 版离线演练"
echo "4  纯本地版签名并提交 Apple 公证"
echo "5  DeepSeek 版签名并提交 Apple 公证"
read "choice?请选择 1 至 5，直接回车退出  "
case "$choice" in
  1) node "$tool" check; exit ;;
  2|4) pkg="../观络-v2.0.0-preview.1-Apple芯片Mac/GuanLuo-2.0.0-preview.1-mac-arm64.pkg" ;;
  3|5) pkg="../观络-DeepSeek-M系列Mac-v2.0.0-preview.2/GuanLuo-2.0.0-preview.2-mac-arm64.pkg" ;;
  *) exit 0 ;;
esac
if [[ -n "${GUANLUO_PREVIEW_DIR:-}" ]]; then
  pkg="$GUANLUO_PREVIEW_DIR/${pkg#../}"
fi
if [[ ! -f "$pkg" ]]; then
  echo "请保留原始安装包及其目录 $pkg"
  exit 1
fi
if [[ "$choice" == 2 || "$choice" == 3 ]]; then
  node "$tool" rehearse "$pkg"
else
  echo "将使用本机 Developer ID 签名，并上传签名安装包至 Apple 公证服务。不会发布到 GitHub。"
  node "$tool" preview "$pkg"
fi
