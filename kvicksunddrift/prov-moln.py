# Oskar: låtsasdatabasen för Google-kontot, med samma regler som firestore.rules. Kör: python prov-moln.py
# Öppna sedan http://localhost:8123/?molntest=anna och http://127.0.0.1:8123/?molntest=anna (två "enheter"). Allt glöms när den stängs.
import json,time
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
S={}
def hel(d):
    return isinstance(d,dict) and set(d)=={'v','nr','enhet','data'} and d['v']==1 and type(d['nr']) is int and isinstance(d['enhet'],str) and len(d['enhet'])<=20 and isinstance(d['data'],str) and len(d['data'])<=900000
class H(BaseHTTPRequestHandler):
    def ut(s,kod,d=None):
        b=json.dumps(d).encode();s.send_response(kod)
        for k,v in(('Access-Control-Allow-Origin','*'),('Access-Control-Allow-Headers','*'),('Access-Control-Allow-Methods','*'),('Content-Type','application/json'),('Content-Length',str(len(b)))):s.send_header(k,v)
        s.end_headers();s.wfile.write(b)
    def do_OPTIONS(s):s.ut(200)
    def alla(s):
        uid=s.path.rpartition('/')[2];kropp=s.rfile.read(int(s.headers.get('Content-Length') or 0))
        if not s.path.startswith('/sparningar/') or not uid or s.headers.get('X-Uid')!=uid:return s.ut(403)
        if s.command=='GET':return s.ut(200,S.get(uid))
        if s.command=='DELETE':S.pop(uid,None);return s.ut(200)
        try:d=json.loads(kropp)
        except ValueError:return s.ut(403)
        if not hel(d) or d['nr']!=(S[uid]['nr'] if uid in S else 0)+1:return s.ut(403)
        S[uid]={**d,'tid':time.time()*1000};s.ut(200)
    do_GET=do_PUT=do_DELETE=alla
    def log_message(s,*a):pass
ThreadingHTTPServer(('127.0.0.1',8124),H).serve_forever()
