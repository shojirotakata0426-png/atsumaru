import os
d=os.path.dirname(os.path.abspath(__file__))
r=lambda n:open(os.path.join(d,n),encoding='utf-8').read()
h=r('page.html').replace('/*CORE*/',r('core.js').split('if(typeof module')[0]).replace('/*DRAW*/',r('draw.js')).replace('/*UI*/',r('ui.js'))
os.makedirs(os.path.join(d,'..','public'),exist_ok=True)
open(os.path.join(d,'..','public','index.html'),'w',encoding='utf-8').write(h)
print(len(h))
