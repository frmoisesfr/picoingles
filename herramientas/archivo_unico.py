"""Une toda la app en un solo HTML para abrirlo con doble clic: python3 herramientas/archivo_unico.py salida.html"""
import re, sys, json, base64, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
b64 = lambda p: base64.b64encode((R/p).read_bytes()).decode()
t = (R/'index.html').read_text()
css = re.sub(r'\.\./(fuentes/[\w-]+\.woff2)', lambda m: 'data:font/woff2;base64,'+b64(m[1]), (R/'css/estilos.css').read_text())
js = (R/'js/contenido.js').read_text()
ids = sorted(set(re.findall(r"'(\d{4,5})'", js)))
pic = 'window.LOGO='+json.dumps('data:image/svg+xml;base64,'+b64('iconos/logo.svg'))+';window.PIC='+json.dumps({i: 'data:image/webp;base64,'+b64(f'pictos/{i}.webp') for i in ids}, indent=0)
pic += ';window.AUDIO='+json.dumps({f'us/{f.stem}': b64(f'audio/us/{f.name}') for f in sorted((R/'audio/us').glob('*.mp3'))}, indent=0)
t = re.sub(r'<link rel="(manifest|apple-touch-icon)".*?>\n|<link rel="icon" href="iconos/favicon.ico".*?>\n', '', t)
t = t.replace('href="iconos/logo.svg"', 'href="data:image/svg+xml;base64,'+b64('iconos/logo.svg')+'"')
t = t.replace('<link rel="stylesheet" href="css/estilos.css">', '<style>'+css+'</style>')
t = t.replace('<script src="js/contenido.js"></script>', '<script>'+pic+'</script>\n<script>'+js+'</script>')
t = t.replace('<script src="js/app.js"></script>', '<script>'+(R/'js/app.js').read_text()+'</script>')
pathlib.Path(sys.argv[1]).write_text(t)
