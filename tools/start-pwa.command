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
checking=mode=='--check-ruby'
server=WEBrick::HTTPServer.new(BindAddress:'127.0.0.1',Port:checking ? 0 : 4196,AccessLog:[],DoNotReverseLookup:true)
port=server.config[:Port]
files={'index.html'=>'text/html; charset=utf-8','sw.js'=>'text/javascript','app.webmanifest'=>'application/manifest+json','icon-192.png'=>'image/png','icon-512.png'=>'image/png'}
# The worker names exactly the model chunks of this build. Older packages
# have no progress file. Do not expose arbitrary files next to the atlas.
worker=File.binread(File.join(root,'sw.js'))
files['review-progress.json']='application/json' if worker.include?('"review-progress.json"')
meshes=worker.scan(/"(mesh-[a-z]+-[0-9a-f]{16}\.bin)"/).flatten.uniq
meshes.each{|name|files[name]='application/octet-stream'}
worker.scan(/"(seminar-[0-9a-f]{16}\.js)"/).flatten.uniq.each{|name|files[name]='text/javascript'}
server.mount_proc('/') do |req,res|
 name=req.path=='/' ? 'index.html' : req.path[1..-1]
 audio=name.match?(/\Atts-[0-9a-f]{16}\.mp3\z/) && File.file?(File.join(root,name))
 unless req['host']=="127.0.0.1:#{port}" && (files.key?(name) || audio)
  res.status=404
  res.body=''
  next
 end
 res['Content-Type']=audio ? 'audio/mpeg' : files[name]
 res['Cache-Control']=audio ? 'public, max-age=31536000, immutable' : 'no-cache'
 res.body=File.binread(File.join(root,name))
end
trap('INT'){server.shutdown}
if checking
 Thread.new do
  require 'net/http'
  begin
   get=->(file){Net::HTTP.new('127.0.0.1',port,nil).get('/'+file)}
   files.each do |file,type|
    result=get.call(file)
    abort file unless result.code=='200' && result.content_type==type.split(';').first && result.body.b==File.binread(File.join(root,file))
   end
   abort '访问范围异常' unless get.call('unlisted.json').code=='404'
   puts "本机网页资源检查通过 #{files.size} 个文件，#{meshes.size} 个模型块"
  ensure
   server.shutdown
  end
 end
else
 puts '请打开 http://127.0.0.1:4196/ ，点击安装并等待离线就绪。按 Control+C 停止。'
 system('/usr/bin/open','http://127.0.0.1:4196/')
end
server.start
RUBY
fi
echo "当前环境缺少可用的本机服务，请直接打开免安装网页版。"
exit 1
