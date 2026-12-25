"""Static equivalents of HAUSE VisualPlate, SequencePlayer and ByteMap."""
from html import escape
import re


def text(x,y,s,kind='',anchor='middle'):
    return f'<text x="{x}" y="{y}" class="{kind}" text-anchor="{anchor}">{escape(str(s))}</text>'


def box(x,y,s,w=130,on=False):
    return (f'<rect x="{x-w/2}" y="{y-23}" width="{w}" height="46" rx="5" class="node {"lit" if on else ""}"/>'
            + text(x,y+6,s))


def wire(d,on=True):
    return f'<path d="{d}" class="wire {"live" if on else ""}" marker-end="url(#{"hot-tip" if on else "tip"})"/>'


def svg(title,h,body):
    return f'''<svg class="schematic" viewBox="0 0 620 {h}" role="img" aria-label="{escape(title)}">
    {body}</svg>'''


def sequence(frames):
    if len(frames)==1:
        return frames[0][1]
    buttons=stages=''
    for i,(label,media,reading) in enumerate(frames):
        buttons+=f'<button type="button" aria-pressed="{str(i==0).lower()}">{label}</button>'
        stages+=f'<div class="step"{"" if i==0 else " hidden"}>{media}<p>{reading}</p></div>'
    return f'''<div class="hause-sequence-player">
    <div class="hause-sequence-steps voice-evidence" role="group" aria-label="Compare views">{buttons}</div>
    <div class="hause-sequence-stage" aria-live="polite">{stages}</div></div>'''


def grid(edited=False,reverse=False):
    body=box(98,146,'Generator 1',156,True)
    body+=box(529,85,'Switch 4',140,True)+box(529,207,'Switch 5',140,not reverse)
    rows=[(132,72,'0',1),(146,194 if edited else 98,'1',.5),(160,220,'2',1)]
    for start,end,slot,weight in rows:
        if reverse and slot=='2':
            continue
        body+=wire(f'M176 {start} C235 {start} 230 {end} 275 {end} H451',slot=='1')
        body+=text(355,end-6,f'slot {slot} ×{weight}','micro')
    if reverse:
        body+=box(98,26,'Battery 3',156)+wire('M176 26H408Q438 26 455 60',False)
    return svg('Generator 1 sends three wires to two switches' if not reverse else
               'Two wires from Generator 1 and one from Battery 3 enter Switch 4',260,body)


def chain(labels,hot=1):
    body=''
    for i,label in enumerate(labels):
        x=107+203*i
        body+=text(x,46,f'0{i+1}','micro')+box(x,98,label,162,i==hot)
        if i: body+=wire(f'M{x-122} 98h34',i<=hot)
    return svg(' → '.join(labels),162,body)


def architecture():
    body=''.join([
        box(310,38,'Application',148,True),
        wire('M272 61L126 115'),wire('M350 61L385 110'),
        box(104,144,'Resident rows',166),box(389,140,'Snapshot',128),
        box(546,66,'Journal',120),wire('M514 89L458 122',False),
        wire('M389 163v37'),box(389,230,'Validate',132),
        wire('M455 230h31',False),box(552,230,'Inspect',114),
        wire('M104 167V295Q104 326 140 326H195'),wire('M353 253L290 297'),
        box(274,326,'ScoredRow',144,True),wire('M346 326h32'),box(434,326,'visit',100),
        wire('M434 349v29'),box(434,408,'Ordered witnesses',207),
        wire('M330 408H14V38H228',False)])
    return svg('The application reads resident rows or validates a snapshot, then visits ordered rows and receives witnesses. Inspection branches after validation.',455,body)


def bytes_map():
    fields=[('Header',64),('Node IDs',96),('Offsets',156),('Forward',128),('Inverse',128),('Records',1344)]
    start=0
    bar=keys=''
    for i,(name,size) in enumerate(fields):
        bar+=f'<span style="flex:{size}"></span>'
        keys+=f'<button aria-pressed="{str(i==0).lower()}" data-range="{start:,}–{start+size-1:,}">{name} <b>{size:,} B</b></button>'
        start+=size
    assert start==1916
    return f'''<div class="byte-map voice-evidence">
    <div class="scale"><span>0</span><span>1,916 B</span></div>
    <div class="byte-bar" aria-hidden="true">{bar}</div>
    <div class="keys">{keys}</div><output>Header · bytes 0–63</output></div>'''


def benchmark(md):
    rows=[line.strip('|').split('|') for line in md.split("## Cost of admission hashing")[0].splitlines() if re.match(r'^\| 1[0,]+ \|',line)]
    assert len(rows)==4
    frames=[]
    for col,label in [(7,'10,000 walks'),(5,'Revise'),(6,'Reopen')]:
        values=[float(row[col]) for row in rows]
        chart=''
        for row,value in zip(rows,values):
            chart+=f'<div><span>{row[0]}</span><i style="width:{100*value/max(values)}%"></i><span>{value:.2f} ms</span></div>'
        frames.append((label,f'<div class="bars voice-evidence">{chart}</div>',f'Nodes at left. The longest bar in this view is {max(values):.2f} ms. Each view has its own scale.'))
    return sequence(frames)


def plate(slug,n,md):
    if slug=='index':
        graph=svg('A graph is inspected or saved and made available to a later reader.',260,
            box(92,130,'Graph',126,True)+wire('M155 130H180L240 64')+wire('M155 130H180L240 196')+
            box(310,48,'Visit rows',160)+box(310,212,'Snapshot',160)+
            wire('M390 48H434Q460 48 460 78V99')+wire('M390 212H434Q460 212 460 182V161')+box(502,130,'Read graph',160,True))
        title='Two ways to read a graph'
        note='Follow connections directly in memory, or save a snapshot and reopen it in another process.'
    elif slug in ('getting-started','cli','query-planning'):
        a=('Original',grid(),'Targets 4, 4, 5. The first two wires point to the same switch.')
        b=('Repoint slot 1',grid(True),'Targets 4, 5, 5. Only the orange wire moves.')
        c=('Incoming',grid(reverse=True),'Sources 1, 1, 3. Read the arrows backwards from Switch 4.')
        if slug=='getting-started':
            title='Three wires, two destinations'
            note='The middle wire carries half weight. The repeated 4 in the result preserves a second connection.'
            graph=sequence([a,c])
        elif slug=='cli':
            title='An edit you can undo'
            note='Repointing produces a child snapshot. Restoring the original root recovers the earlier bytes.'
            graph=sequence([a,b,('Restore',grid(),'Reading the first snapshot returns 4, 4, 5 again.')])
        else:
            title='Count visits before returning rows'
            note='For this one-hop power grid query, the starting node and three slots cost four visits.'
            graph=sequence([('4 visits',grid(),'Complete result · 4, 4, 5'),('3 visits',chain(['Start','2 slots read','Refusal'],2),'The third slot exceeds the budget. No partial rows are returned.')])
    elif slug=='workbench':
        title='Follow the middle connection'
        note='Illustrated walkthrough of the Mac app. Select Generator 1, edit slot 1, then choose revision 1 to inspect the original wiring.'
        graph='<video controls playsinline preload="none" poster="../grid.jpg" src="../grid.mp4" aria-label="Power grid revision walkthrough"></video>'
    elif slug=='architecture':
        title='Two inputs, one visitor'
        note='The journal supplies a snapshot. Validated bytes and resident rows meet at the same row interface. The outer line carries ordered witnesses back to the caller.'
        graph=architecture()
    elif slug=='storage-format':
        title='Inside grid.ktr'
        note='The 12 nodes and 16 uses occupy 1,916 bytes. Select a field to see its inclusive byte range. Widths are proportional to the file.'
        graph=bytes_map()
    elif slug=='transactions-and-revisions':
        title='Only one writer can advance the head'
        note='Each writer expects root A. Once the first publishes B, the other must reopen and check its parent.'
        graph=sequence([('First writer',chain(['Head A','Expect A','Publish B'],2),'The parent matches. The new snapshot becomes the head.'),('Stale writer',chain(['Head B','Expect A','Refuse'],1),'The journal remains at B. The stale edit cannot replace it.')])
    elif slug=='ordered2':
        title='Two revisions share one object'
        note='Both revisions refer to the unchanged object. The new revision adds its replacement while the old version stays readable.'
        graph=svg('Two commits each point to their own changed data and share the same unchanged object.',245,
             box(104,58,'Revision A',150)+box(104,186,'Revision B',150,True)+
             box(504,42,'Original',180)+box(504,122,'Shared',180)+box(504,202,'Replacement',180,True)+
             wire('M179 50L406 42',False)+wire('M179 66L406 115',False)+wire('M179 178L406 129')+wire('M179 194L406 202'))
    elif slug=='compute':
        title='Which result needs to run again?'
        note='In this example each output reads a separate input. Changing A leaves the lower path untouched.'
        graph=sequence([(f'Change {k}',svg(f'Only the path from {k} runs again',203,''.join(
            box(100,y,'Input '+key,140,key==k)+wire(f'M170 {y}h65',key==k)+box(308,y,'× 2',130,key==k)+wire(f'M373 {y}h64',key==k)+box(520,y,'Result '+key,150,key==k)
            for y,key in [(56,'A'),(147,'B')])),f'Recompute result {k}. Reuse result {other}.') for k,other in [('A','B'),('B','A')]])
    elif slug=='performance':
        title='A local walk and a full revision'
        note='On the measured grid, 10,000 walks took 3.46 to 4.44 ms. Rewriting the snapshot grew more expensive as the graph grew.'
        graph=benchmark(md)
    elif slug=='conformance':
        title='What survives a round trip?'
        note='Compare the expected root, then check that two separate connections to Switch 4 survive in their original order.'
        graph=chain(['Write grid','Check root','Read 4, 4, 5'],2)
    elif slug=='roadmap':
        title='From storage to substitution'
        note='These milestones describe acceptance goals. Experimental implementations can appear before a release qualifies.'
        graph=chain(['0.3 · Evolve','0.4 · Execute','0.5 · Replace'])
    else:
        raise KeyError(slug)
    return f'''<figure class="hause-visual-plate">
    <div class="hause-visual-plate-media">{graph}</div>
    <figcaption><span class="voice-evidence">FIG. {n:02} &nbsp; / &nbsp; KNOTRAIL 0.2</span>
    <p class="voice-editorial">{title}</p><p class="voice-system">{note}</p></figcaption></figure>'''
