#!/bin/zsh
set -eu
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if [[ -f pwa/index.html ]]; then
  site=./pwa/
else
  site=../release/pwa/
fi
if [[ ! -f "$site/index.html" ]]; then
  echo "找不到网页，请先解压完整目录。"
  exit 1
fi
if command -v node >/dev/null && [[ "${1:-}" != "--check-ruby" ]]; then
  exec node pwa-server.mjs "$site"
fi
if /usr/bin/ruby -rwebrick -e 'exit' 2>/dev/null; then
  exec /usr/bin/ruby -rwebrick - "$site" "${1:-}" <<'RUBY'
root,mode=ARGV
server=WEBrick::HTTPServer.new(BindAddress:'127.0.0.1',Port:4196,AccessLog:[],DoNotReverseLookup:true)
files={'index.html'=>'text/html; charset=utf-8','sw.js'=>'text/javascript','app.webmanifest'=>'application/manifest+json','icon-192.png'=>'image/png','icon-512.png'=>'image/png'}
server.mount_proc('/') do |req,res|
 name=req.path=='/' ? 'index.html' : req.path[1..-1]
 raise WEBrick::HTTPStatus::NotFound unless req['host']=='127.0.0.1:4196' && files.key?(name)
 res['Content-Type']=files[name]
 res['Cache-Control']='no-cache'
 res.body=File.binread(File.join(root,name))
end
trap('INT'){server.shutdown}
puts '请打开 http://127.0.0.1:4196/ ，点击安装并等待离线就绪。按 Control+C 停止。'
if mode=='--check-ruby'
 Thread.new do
  require 'net/http'
  files.each_key do |file|
   result=Net::HTTP.get_response(URI('http://127.0.0.1:4196/'+file))
   abort file unless result.code=='200' && result.body==File.binread(File.join(root,file))
  end
  puts '本机网页资源检查通过'
  server.shutdown
 end
else
 system('/usr/bin/open','http://127.0.0.1:4196/')
end
server.start
RUBY
fi
echo "当前环境缺少可用的本机服务，请直接打开免安装网页版。"
exit 1
