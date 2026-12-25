"""Render offline HAUSE sequences from the checked operation cards."""
from html import escape
import re
from plates import box, wire, text, sequence, chain, svg

def grid(frame, names):
    points = [(73,52),(73,274),(73,160),(313,100),(313,246),(547,162)]
    active = frame['step'] in ['reserve','resume','correct','undo']
    body = ''
    for e in frame['edges']:
        if e['role']=='KEEPS':
            continue
        x,y=points[e['target']-1]
        u,v=points[e['owner']-1]
        spare=e['role']=='RESERVE'
        state='standby' if spare and not active else 'on' if spare else 'run' if frame['outcomes'][e['owner']-1]=='ran' else 'held'
        body+=f'<g class="flow {state}">'+wire(f'M{x+65} {y}L{u-71} {v}',False)+text((x+u)/2,(y+v)/2-12,'Standby' if state=='standby' else '× '+str(e['weight']),'micro')+'</g>'
    for i,((x,y),name,val,status) in enumerate(zip(points,names,frame['values'],frame['outcomes'])):
        low=i==0 and (active or frame['step']=='fail')
        state='low' if low else 'on' if i==2 and active else 'run' if status=='ran' else 'held'
        shown=val if val is not None else '…'
        desc='Low supply' if low else 'Active' if state=='on' else 'Pending' if val is None else status
        body+=f'<g class="flow {state}">'+box(x,y,name+' '+str(shown))+text(x,y+40,desc,'micro')+'</g>'
    return svg(frame['reason'],328,body)

def lesson(slug,md,frames,names,n):
    name=slug.removeprefix('op-')
    if name=='cookbook':
        views=[('Sheet',['A1  7','B1  7 + 7','C1  14'],'Two uses of the same input contribute twice.'),
               ('Build',['Header','Two objects','One binary'],'Keep both paths but schedule one target.'),
               ('Shipping',['100 units','54 + 32','86 units'],'Add the surviving deliveries from the two routes.')]
        title='What should count twice?'
        note='The visitor reports paths. Each application chooses what to do with them.'
        media=sequence([(label,chain(labels,2),reading) for label,labels,reading in views])
    else:
        pairs={'operations':[0,1,2,3,4],'identity':[0,1],'update':[0,1],'commit':[0,1],'reopen':[3,4],'branch':[0,1,7],'diff':[0,1],'merge':[1,7,8],'restore':[8,9],'evaluate':[0,1],'demand':[2,3],'schedule':[2,3],'cache':[3,4],'invalidate':[1,2],'recompute':[0,1],'observe':[1,2],'propose':[0,3],'apply':[0,1],'replay':[3,5,6],'trace':[0,1],'explain':[0,3],'profile':[4,5],'compare':[8,9],'remove':[5,6]}
        if name in pairs:
            states=[frames[i] for i in pairs[name]]
            media=sequence([(f['label'],grid(f,names),escape(f['reason'])+' · '+str(len(f['ran']))+' calls') for f in states])
            title='Which inputs changed?'
            note='Supply flows to the right. Tick history is hidden. Amber marks execution, green activation and red low supply. The labels give the state of each station.'
        else:
            before,after=re.search(r'\|---\|---\|\n\| (.*?) \| (.*?) \|',md).groups()
            title=md.splitlines()[4]
            note='Follow the highlighted stage. These are illustrations of the example.'
            routes={'traverse':['North 1','East 4','Town 6'],'expand':['North 1','East 4','Stop here'],'reverse':['Town 6','Incoming','East + West'],'filter':['Town 6','Read both','East only'],'match':['Reserve','RESERVE','No FEEDS'],'project':['Town 6','Two paths','Count 2'],'inspect':['Snapshot','Check','Read root'],'edge':['East','Use 6','Town'],'node':['ID 4','Hub body','East'],'property':['129.6','× 10','1296'],'snapshot':['8 uses','Hide 3','5 lines'],'verify':['Bytes','Check','Compare root'],'insert':['Object 2','Tool 4','Present'],'repoint':['Object 2','Change use','Tool 4'],'select':['A1','Region 2','C1'],'replace':['Formula','Candidate','Test panel'],'qualify':['0 → 0','7 → 7','Reject'],'rollback':['Old head','New writer','Refuse']}
            labels=routes[name]
            media=sequence([('Before',chain(labels,0),escape(before)),('After',chain(labels,2),escape(after))])
    return f'<figure class="hause-visual-plate"><div class="hause-visual-plate-media">{media}</div><figcaption><span class="voice-evidence">FIG. {n:02} / OPERATIONS</span><p class="voice-editorial">{escape(title)}</p><p>{note}</p><a href="../index.html#tour">Inspect the grid →</a></figcaption></figure>'
