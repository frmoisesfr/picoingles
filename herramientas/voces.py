"""Graba en audio/ todo lo que la app dice en inglés, con la voz abierta Kokoro (Apache 2.0).
Uso: node textos.js gb|us > textos.json; python voces.py <carpeta modelos> textos.json gb|us [parte total]
Necesita onnxruntime, sherpa-onnx, numpy, ffmpeg y los modelos kokoro-multi-lang-v1_0 y
sherpa-onnx-whisper-small.en, de las descargas de github.com/k2-fsa/sherpa-onnx.
Cada toma va entre dos frases y se recorta, porque la voz añade sonidos en los bordes. Después
un reconocedor de voz la escucha, y si no la entiende se prueba otra toma."""
import sys,json,re,difflib,subprocess,pathlib,numpy as np,onnxruntime as ort,sherpa_onnx as s
M=pathlib.Path(sys.argv[1]);acc=sys.argv[3];part,tot=(int(x) for x in sys.argv[4:6]) if len(sys.argv)>5 else (0,1)
K=M/'kokoro-multi-lang-v1_0';W=M/'sherpa-onnx-whisper-small.en';OUT=pathlib.Path(__file__).resolve().parent.parent/'audio'/acc;OUT.mkdir(parents=True,exist_ok=True)
sid={'gb':21,'us':2}[acc];SR=24000;H=240
V=np.fromfile(K/'voices.bin','float32').reshape(-1,510,256)[sid]
T={}
for l in open(K/'tokens.txt',encoding='utf8'):k,i=l.rstrip('\n').rsplit(' ',1);T[k or ' ']=int(i)
L={}
for l in open(K/f'lexicon-{acc}-en.txt',encoding='utf8'):p=l.split();L.setdefault(p[0],''.join(p[1:]))
o=ort.SessionOptions();o.intra_op_num_threads=1;S=ort.InferenceSession(str(K/'model.onnx'),o)
asr=s.OfflineRecognizer.from_whisper(encoder=str(W/'small.en-encoder.int8.onnx'),decoder=str(W/'small.en-decoder.int8.onnx'),tokens=str(W/'small.en-tokens.txt'),num_threads=1)
def plural(w):
    # Plurales que faltan en el diccionario, con la regla de pronunciación inglesa
    s_=next(x for x in(w[:-1],w[:-3]+'y',w[:-2]) if x in L);f=L[s_]
    return f+('ɪz' if f[-1] in 'szʃʒʧʤ' else 's' if f[-1] in 'ptkfθ' else 'z')
for _,t in json.load(open(sys.argv[2])):
    for w in re.findall("[a-z']+",t.lower()):
        if w not in L:L[w]=plural(w);print('plural',w,L[w])
SUELTAS={'ear':'ˈɪəː','arm':'ˈɑːːm','hair':'hˈɛə'} if acc=='gb' else {'duck':'dˈək','neck':'nˈek'} # palabras cortas que solo se entienden así
ph=lambda t:''.join(L[w] if w[0].isalpha() else w for w in re.findall(r"[a-z']+|[.,!?…]|\s",t.lower()))
def gen(p,sp):
    ids=[T[c] for c in p];return S.run(None,{'tokens':np.array([[0,*ids,0]],'int64'),'style':V[len(ids)][None],'speed':np.array([sp],'float32')})[0].squeeze()
def quiet(x):e=np.sqrt(np.array([np.mean(x[i:i+H]**2) for i in range(0,len(x)-H,H)]));return e<.008
def gaps(q,a,b,near,end):
    """Silencios ordenados: primero los largos y cercanos a donde debe empezar (o acabar) la frase de apoyo."""
    G=[];i=a
    while i<b:
        if q[i]:
            j=i
            while j<b and q[j]:j+=1
            if j-i>3 and abs((j if end else i)-near)<70:G.append((abs((j if end else i)-near)-(j-i)*1.5,i,j))
            i=j
        else:i+=1
    return [g[1:] for g in sorted(G)]
def span(t,sp):
    q=np.where(~quiet(gen(ph(t),sp)))[0];return q[-1]-q[0]
D={}
def takes(t,lead,tail,sep,sp):
    for z in(lead,tail):
        if z and (z,sp) not in D:D[z,sp]=span(z,sp)
    x=gen(ph((lead+sep if lead else '')+t+(sep if t[-1]=='.' else ' … ')+tail),sp);q=quiet(x);v=np.where(~q)[0];a,b=v[0],v[-1];R=[]
    fin=gaps(q,a,b,b-D[tail,sp],True)[:3];ini=[(0,a)] if not lead else gaps(q,a,b,a+D[lead,sp],False)[:3]
    for m,(e,i) in sorted((m,(e,i)) for m,(e,i) in((n1+n2,(g[0],l[1])) for n1,g in enumerate(fin) for n2,l in enumerate(ini))):
        if e-i<14:continue
        y=x[max(0,i-3)*H:(e+7)*H].copy();f=min(480,len(y)//4);y[:240]*=np.linspace(0,1,240);y[-f:]*=np.linspace(1,0,f);R.append(y)
    return R
HOM={'pair':'pear','b':'bee','be':'bee','i':'eye','aye':'eye','hare':'hair','aunt':'ant','dear':'deer','read':'red','blew':'blue','flour':'flower','bored':'board','colour':'color','yogurt':'yoghurt','tummie':'tummy','gluten':'glue','plain':'plane','bare':'bear','10':'ten','leak':'leek','grey':'gray','nee':'knee','whale':'whale','wail':'whale','see':'see','sea':'see','ladybird':'ladybird','teddie':'teddy','diningroom':'dining','heir':'hair','high':'eye'}
norm=lambda t:''.join(HOM.get(w,w) for w in re.findall("[a-z0-9]+",t.lower().replace("'",'')))
def hear(x,n):
    g=np.zeros(12000,'float32');st=asr.create_stream();st.accept_waveform(SR,np.concatenate([g]+[x,g]*n).astype('float32'));asr.decode_stream(st);return st.result.text.strip()
def score(y,t,word):
    h=hear(y,3 if word else 1);a=norm(t);b=norm(h);
    if word:return max(difflib.SequenceMatcher(None,a*k,b).ratio() for k in(1,2,3)),h
    return difflib.SequenceMatcher(None,a,b).ratio(),h
C=[(a,b,c,d) for d in(.85,.8,.92) for c in('. ','… ') for a,b in(('listen to the word','listen to the word.'),('this is the word','thank you very much.'))]
def toma(t,n):
    a,b,c,d=C[n];s_=SUELTAS.get(t);v_=L.get(t)
    if s_:L[t]=s_;d-=.08
    try:return takes(t if t[-1] in '.!?' else t+'.',a if es_palabra(t) else '',b,c,d)
    finally:
        if s_:L[t]=v_
es_palabra=lambda t:t[-1] not in '.!?' and not re.match('(Find|Touch|Who) ',t)
def guarda(i,y):
    v=y[np.abs(y)>.01];y=np.clip(y*(.11/np.sqrt(np.mean(v**2))),-.97,.97)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','40k',str(OUT/f'{i}.mp3')],input=y.astype('float32').tobytes(),check=True)
todo=[x for x in sorted(json.load(open(sys.argv[2])),key=lambda x:es_palabra(x[1]))[part::tot] if not (OUT/f'{x[0]}.mp3').exists()]
# Primera vuelta: se escuchan varias tomas juntas, que es mucho más rápido
mal=[];sep=np.zeros(int(SR*.7),'float32')
def lote(L):
    ys=[(i,t,next(iter(toma(t,0)),None)) for i,t in L];ok=[x for x in ys if x[2] is not None];mal.extend((i,t) for i,t,y in ys if y is None)
    if not ok:return
    st=asr.create_stream();st.accept_waveform(SR,np.concatenate([sep]+[z for _,_,y in ok for z in(y.astype('float32'),sep)]));asr.decode_stream(st)
    h=[HOM.get(w,w) for w in re.findall('[a-z0-9]+',st.result.text.lower().replace("'",''))]
    e=[(HOM.get(w,w),k) for k,(_,t,_) in enumerate(ok) for w in re.findall('[a-z0-9]+',t.lower().replace("'",''))]
    malos={k for op,a,b,c,d in difflib.SequenceMatcher(None,[w for w,_ in e],h,False).get_opcodes() if op!='equal' for k in({k for _,k in e[a:b]} or {k for _,k in e[max(0,a-1):a+1]})}
    for k,(i,t,y) in enumerate(ok):
        if k in malos:mal.append((i,t))
        else:guarda(i,y)
for k in range(0,len(todo),8):lote(todo[k:k+8]);print('vuelta 1',k+8,'mal',len(mal),flush=True)
if '--revisar' in sys.argv:
    # Escucha cada palabra ya grabada por separado, sin el contexto de otras, y repite las que fallan
    todas=[x for x in json.load(open(sys.argv[2]))][part::tot]
    for i,t_ in todas:
        f=OUT/f'{i}.mp3'
        if not es_palabra(t_):continue
        y=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',str(f),'-f','f32le','-ar',str(SR),'-ac','1','-'],capture_output=True).stdout,'float32') if f.exists() else None
        if y is None or score(y,t_,True)[0]<.999:mal.append((i,t_))
    print('a repetir',[t for _,t in mal],flush=True)
nd=0
for i,t in mal:
    best=(-1,None,'')
    for n in range(len(C)):
        for y in toma(t,n)[:4]:
            r,h=score(y,t,es_palabra(t))
            if r>best[0]:best=(r,y,h)
            if r>=.999:break
        if best[0]>=.999 or(n>=5 and best[0]>.9):break
    r,y,h=best
    if y is not None:guarda(i,y)
    if r<.999:nd+=1;print('DUDA',i,round(r,2),h,flush=True)
print('FIN',part,nd,'dudosos')
