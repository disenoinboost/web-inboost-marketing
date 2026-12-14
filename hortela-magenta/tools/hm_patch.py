"""Genera el `code` de novamira/execute-php que aplica a la capa del servidor (assets/hm-boceto-fix.css/.js) solo los cambios
respecto al último commit (git HEAD), como sustituciones «texto viejo → texto nuevo». Mucho más pequeño que hm_push.py.

Uso: python3 -I hortela-magenta/tools/hm_patch.py [carpeta_fix] [--base=<commit>] > patch.php
(--base: la versión que hay publicada; por omisión HEAD. Si ya has hecho commit de los cambios, pasa el commit anterior.)
Protección: el PHP solo escribe si el archivo del servidor es exactamente la versión de HEAD (md5) y si el resultado tiene el
md5 de la copia local; si no, no toca nada y lo dice (otra sesión cambió la capa: traerla, fusionar y repetir).
"""
import base64, difflib, gzip, hashlib, json, os, subprocess, sys

args = [a for a in sys.argv[1:] if not a.startswith('--')]
BASE = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--base=')), 'HEAD')
d = args[0] if args else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'capa-fix')
top = subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], cwd=d, text=True).strip()
ops, base, new = {}, {}, {}
for k in ('css', 'js'):
    f = os.path.join(d, 'hm-boceto-fix.' + k)
    cur = open(f, encoding='utf-8').read()
    old = subprocess.check_output(['git', 'show', BASE + ':' + os.path.relpath(os.path.abspath(f), top)], cwd=d).decode('utf-8')
    base[k], new[k] = hashlib.md5(old.encode()).hexdigest(), hashlib.md5(cur.encode()).hexdigest()
    a, b = old.splitlines(keepends=True), cur.splitlines(keepends=True)
    lst = []
    for tag, i1, i2, j1, j2 in reversed(difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes()):
        if tag == 'equal':
            continue
        # posición en caracteres en el texto viejo (se aplica de atrás adelante, así las posiciones no se mueven)
        pos = sum(len(x) for x in a[:i1])
        lst.append([pos, ''.join(a[i1:i2]), ''.join(b[j1:j2])])
    ops[k] = lst
raw = json.dumps(ops, ensure_ascii=False).encode()
b64 = base64.b64encode(gzip.compress(raw, 9, mtime=0)).decode()
sys.stderr.write('base64: %d bytes · base %s · nueva %s · cambios %s\n' % (len(b64), base, new, {k: len(v) for k, v in ops.items()}))
print(
    "$ops=json_decode(gzdecode(base64_decode('" + b64 + "')),true);$a=get_stylesheet_directory().'/assets/';"
    "$base=" + json.dumps(base).replace('{', '[').replace('}', ']').replace(':', '=>') + ";$new=" + json.dumps(new).replace('{', '[').replace('}', ']').replace(':', '=>') + ";$out=[];"
    "foreach(['css','js'] as $k){$f=$a.'hm-boceto-fix.'.$k;$t=file_get_contents($f);if(md5($t)!==$base[$k]) return ['NO SUBIDO'=>'hm-boceto-fix.'.$k.' no es la version de HEAD (otra sesion la cambio)','servidor'=>md5($t),'esperado'=>$base[$k]];"
    "$out[$k]=$t;}"
    "foreach(['css','js'] as $k){$t=$out[$k];foreach($ops[$k] as $o){list($pos,$old,$nw)=$o;$bp=strlen(mb_substr($t,0,$pos,'UTF-8'));if(substr($t,$bp,strlen($old))!==$old) return ['NO SUBIDO'=>'el texto viejo no coincide en '.$k.' (posicion '.$pos.')'];$t=substr($t,0,$bp).$nw.substr($t,$bp+strlen($old));}if(md5($t)!==$new[$k]) return ['NO SUBIDO'=>'resultado distinto en '.$k,'md5'=>md5($t)];$out[$k]=$t;}"
    "$st=date('Ymd-His');foreach(['css','js'] as $k){$f=$a.'hm-boceto-fix.'.$k;copy($f,$f.'.bak-'.$st);file_put_contents($f.'.tmp',$out[$k]);rename($f.'.tmp',$f);}"
    "clearstatcache();hm_dist_reset();$r=wp_remote_get(home_url('/projetos/camolas'),['timeout'=>40,'sslverify'=>false]);preg_match('#hm-boceto-fix\\.js\\?v=(\\d+)#',wp_remote_retrieve_body($r),$m);"
    "return ['http'=>wp_remote_retrieve_response_code($r),'v_servida'=>$m[1]??null,'md5'=>['css'=>md5_file($a.'hm-boceto-fix.css'),'js'=>md5_file($a.'hm-boceto-fix.js')],'esperado'=>$new];"
)
