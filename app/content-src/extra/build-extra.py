import json,re,collections
from wordfreq import zipf_frequency as Z
import sys
# WordNet 3.1 dict folder (npm wordnet-db 3.1.14, package/dict). Usage: python3 build-extra.py <dict-folder>
D=sys.argv[1].rstrip('/')+'/'
PC={'noun':'n','verb':'v','adj':'a','adv':'r'}
SYN={}   # (pos,off) -> dict
def load(p):
    for line in open(D+'data.'+p,encoding='latin-1'):
        if line.startswith('  '): continue
        head,_,gloss=line.partition(' | ')
        t=head.split(); off=t[0]; ss=t[2]; wc=int(t[3],16)
        words=[t[4+2*i].replace('_',' ') for i in range(wc)]
        words=[re.sub(r'\(.*\)$','',w) for w in words]
        k=4+2*wc; pc=int(t[k]); ptrs=[]
        for i in range(pc):
            sym,o,pp,st=t[k+1+4*i:k+5+4*i]; ptrs.append((sym,pp if pp!='s' else 'a',o,st))
        g=gloss.strip(); exs=re.findall(r'"([^"]+)"',g); d=re.split(r'; "',g)[0].split(';')[0].strip()
        SYN[(ss if ss!='s' else 'a',off)]=dict(w=words,p=ptrs,d=d,ex=exs)
for p in PC: load(p)
IDX={}
for p,c in PC.items():
    for line in open(D+'index.'+p,encoding='latin-1'):
        if line.startswith('  '): continue
        t=line.split(); sc=int(t[2]); pc=int(t[3]); offs=t[-sc:]
        IDX.setdefault(t[0].replace('_',' '),{})[c]=offs
POSC={'noun':'n','verb':'v','adjective':'a','adverb':'r'}
def zf(x): return Z(x,'en')
def reg(a,b):
    if '-' in a or ' ' in a: return ""
    d=zf(a)-zf(b)
    if d>=0.8: return "More common, everyday word."
    if d<=-0.8: return "Rarer and more formal or literary."
    return ""
def short(d,n=90):
    d=re.sub(r'^\([^)]*\)\s*','',d.strip())
    return d if len(d)<=n else d[:n].rsplit(' ',1)[0]+"…"
BAD=re.compile(r"[A-Z0-9]|\.")
CAP=6; MINF=2.0; EASY=False
BLOCK={'crap','shit','fuck','piss','ass','arse','bitch','bastard','damn','hell','dick','cock','prick','tit','tits','screw','bang','lay','knock off','bugger','sod','bollocks','whore','pussy','nigga','nigger','fag','queer','retard','spic','jew'}
def build(w,pos,mean):
    c=POSC.get(pos,'n'); offs=IDX.get(w,{}).get(c,[])
    if not offs: return None
    # pick sense whose gloss matches mean
    main=None
    for o in offs:
        S=SYN.get((c,o))
        if S and mean and S['d'][:40]==mean[:40]: main=(c,o);break
    if not main: main=(c,offs[0])
    M=SYN[main]
    syn=[];alt=[];seen={w}
    def add(lst,x,note):
        n=x.replace('our','or').replace('-',' ')
        if x in seen or n in seen or BAD.search(x) or len(lst)>=CAP or zf(x)<MINF or w in x.split() or x in BLOCK or len(x.split())>2 or (len(x.split())>1 and zf(x)<3.5) or ('-' in x and lst is syn) or (len(w)>=3 and x.startswith(w[:4] if len(w)>3 else w) and lst is syn) or x in ('change magnitude','section man','time period','black','laying claim','golden','blessed'): return
        seen.add(x); seen.add(n); lst.append([x,note])
    for x in M['w']: add(syn,x,("Same meaning. "+reg(x,w)).strip() if reg(x,w) else "Same meaning; you can usually swap them.")
    # other senses -> words close in a different sense
    for o in offs:
        if (c,o)==main: continue
        S=SYN.get((c,o))
        if EASY: continue
        for x in S['w']:
            if zf(x)<3.2 or sum(1 for t in syn if t[1].startswith('Close only'))>=2: continue
            add(syn,x,f"Close only when {w} means “{short(S['d'],70)}”.")
    for sym,pp,o,st in M['p']:
        S=SYN.get((pp,o));
        if not S: continue
        if sym=='&':
            for x in S['w'][:2]:
                if EASY and zf(x)<3.5: continue
                add(syn,x,f"Close, but a little different: “{short(S['d'])}”. {reg(x,w)}".strip())
        if sym=='!':
            si=int(st[2:],16)-1
            x=S['w'][si] if 0<=si<len(S['w']) else S['w'][0]; add(alt,x,"The opposite. Use it to say the reverse.")
        if sym in('@','@i'):
            for x in S['w'][:2]:
                if zf(x)<2.8: continue
                add(alt,x,f"More general word, for when the detail doesn't matter: {x} means “{short(S['d'],60)}”.")
        if sym=='^':
            for x in S['w'][:1]: add(alt,x,f"Related idea: “{short(S['d'])}”.")
    hy=[(sym,pp,o) for sym,pp,o,st in M['p'] if sym in('~','~i')]
    hy.sort(key=lambda t:-max(zf(x) for x in SYN[(t[1],t[2])]['w']))
    for sym,pp,o in hy[:3]:
        S=SYN[(pp,o)]; x=max(S['w'],key=zf)
        if zf(x)<3.0: continue
        add(alt,x,f"A more exact word: “{short(S['d'])}”. Use it to be specific.")
    # examples from all senses that contain the word
    ex=[]
    for o in offs:
        for e in SYN[(c,o)]['ex']:
            if re.search(r'\b'+re.escape(w[:max(3,len(w)-2)]),e,re.I) and len(e.split())>=4 and e not in ex: ex.append(e[0].upper()+e[1:]+('' if e[-1] in '.!?' else '.'))
    return {k:v for k,v in dict(s=syn,a=alt,e=ex[:4]).items() if v}

import json as J
W=J.load(open('../../content/words.json')); ws=W['words'] if isinstance(W,dict) else W
out={}
for a in ws:
    lvl=a['level']
    globals()['MINF']=3.0 if lvl in('starter','basic') else 2.2; globals()['EASY']=lvl in('starter','basic')
    r=build(a['word'],a['pos'],a['meaning'])
    if r: r.pop('e',None)
    if r: out[a['sense']]=r
open('wordnet-extra.json','w').write(J.dumps(out,ensure_ascii=False,indent=0,sort_keys=True))
c=collections.Counter()
for v in out.values(): c['s']+=len(v.get('s',[])); c['a']+=len(v.get('a',[]))
print(len(out),c)
for k in ['happy#1','big#1','assumption#1','weekend#1','abundant#1','teacher#1']: print(k,out.get(k))
