"""테스트판을 그대로 내보내되 index.html 맨 앞에 시험용 준비 스크립트만 끼워 넣는 서버 (WebKit은 미리 실행 스크립트를 넣을 수 없어서). usage: serve.py PORT"""
import sys,os,http.server,functools;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','release_qa'));import matrix as mx
ROOT=os.path.normpath(os.path.join(HERE,'..','..','..'));PRE='<script>window.__errs=[];addEventListener("error",e=>__errs.push(String(e.message||e)));addEventListener("unhandledrejection",e=>__errs.push("rej "+String(e.reason&&e.reason.message||e.reason)));'+mx.INIT+'</script>'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        if self.path.split('?')[0] in('/','/index.html'):
            b=open(ROOT+'/index.html','rb').read().replace(b'<head>',b'<head>'+PRE.encode(),1);self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
        else: super().do_GET()
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),functools.partial(H,directory=ROOT)).serve_forever()
