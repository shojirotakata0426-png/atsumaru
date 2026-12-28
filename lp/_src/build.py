import os,re,sys
import os.path; R=os.path.dirname(os.path.abspath(__file__))
css=open(R+'/kit/kit.css').read();js=open(R+'/kit/kit.js').read()
names=sys.argv[1:] or [f[:-5] for f in sorted(os.listdir(R+'/src')) if f.endswith('.html') and not f.startswith('_')]
for n in names:
    s=open(f'{R}/src/{n}.html').read()
    assert '/*KIT_CSS*/' in s and '/*KIT_JS*/' in s, n
    kit=open(R+'/kit/diagnosis.js').read() if n in ('mado','koi') else js
    if n=='posemosaic': kit=open(R+'/kit/posemosaic.js').read()
    if n=='post':
        key="const quietUI=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;"
        assert key in kit
        kit=kit.replace(key,'/*INC:_post_motion.js*/')
    s=s.replace('/*KIT_CSS*/',css).replace('/*KIT_JS*/',kit)
    s=re.sub(r'/\*INC:([\w.]+)\*/',lambda m:open(R+'/src/'+m.group(1)).read(),s)
    os.makedirs(f'{R}/out/{n}',exist_ok=True)
    open(f'{R}/out/{n}/index.html','w').write(s)
    print(n,len(s))
