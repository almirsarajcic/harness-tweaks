#!/usr/bin/env python3
"""Make a separate test candidate from the exact previously patched 30866 app."""
import argparse
import hashlib
import plistlib
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
DEFAULT_TOOLS = Path(__file__).resolve().parent / "asar-tools"
BASELINE_ASAR_SHA256='676da22e1e919bad36356e03757c91d9923d786b822d94059f485a84cd3ef236'
HEADER='fff96463e2501df48b965057efd6c63e5bd1a49e445cde68ece6eda1241d5f20'
ROW='webview/assets/async/364303.2eba5f3e06.js'
CHAT='webview/assets/async/163341.a0e14d03d9.js'
SHORT_RECENTS_PAGING = {
    'before': 'maxItems:10,paginationMode:nE||"chats"===t4.at(-1)?"infiniteScroll":"button",onOrderChange:es',
    'after': 'maxItems:10,paginationMode:!eR&&!es&&tH.chatKeys.length>0&&tH.chatKeys.length<10?"button":nE||"chats"===t4.at(-1)?"infiniteScroll":"button",onOrderChange:es',
}
def change(a,b):return {'before':a,'after':b}
# Both menu variants use the app's existing menu items and callbacks.
HELPER='function sectionButton(getItems,nativeOverlays){let items=async()=>((await getItems())?.find(e=>e.id==="move-to-custom-section")?.submenu??[]),button=e=>(0,a.jsx)(ew.$,{...e,color:"secondary",variant:"transparent",size:"3xs",uniform:!0,"aria-label":"Section","aria-haspopup":"menu",children:(0,a.jsx)(w.gYX,{})}),native=nativeOverlays?ea.Y2:null;return(0,a.jsx)("span",{onPointerDown:e=>e.stopPropagation(),onClick:e=>e.stopPropagation(),onKeyDown:e=>e.stopPropagation(),children:null!=native?(0,a.jsx)(native.NativeContextMenu,{menuShortcuts:!0,align:"start",getItems:items,trigger:button}):(0,a.jsx)(x.t,{trigger:"click",align:"start",contentWidth:"xs",getItems:items,children:button({})})})}'
def edits():
 return {ROW:[
  change('function eH(e){let t,n,i,l,s,u,h=(0,r.c)(33)',HELPER+'function eH(e){let t,n,i,l,s,u,h=(0,r.c)(34)'),
  change('n=null==y?[]:[{id:"thread-pin-action"','n=null==y||y.section?[]:[{id:"thread-pin-action"'),
  change('let E=null==y?N:null;', 'let E=y?.section?sectionButton(y.section,j):null==y?N:null;'),
  # Cache the Section eligibility along with the other inputs to inline Archive.
  change('h[16]!==P||h[17]!==R?(i=null!=g&&(null==x||R)?',
         'h[16]!==P||h[17]!==R||h[33]!==!!y?.section?(i=null!=g&&(null==x||R&&!y?.section)?'),
  change('h[16]=P,h[17]=R,h[18]=i)', 'h[16]=P,h[17]=R,h[33]=!!y?.section,h[18]=i)'),
  change('tC=(0,r.c)(257);tC[0]!==e?', 'tC=(0,r.c)(258);tC[0]!==e?'),
  change('tC[183]!==nq||tC[184]!==tz?(tu=', 'tC[183]!==nq||tC[184]!==tz||tC[257]!==e3.navigationState?(tu='),
  change('getMenuItems:nq||tX?()=>nO("row-actions"):void 0,onBeforeOpen:tX?', 'getMenuItems:nH?()=>nO("context-menu"):nq||tX?()=>nO("row-actions"):void 0,onBeforeOpen:tX?'),
  change('pinAction:nH?{ariaLabel:tq.formatMessage(tk?$.LP:$.a5),isPinned:tk,save:()=>(0,ef.L)(tU,o,!tk,void 0,{hostId:tF})}:void 0', 'pinAction:nH?{section:()=>nO("context-menu")}:void 0'),
  change('tC[183]=nq,tC[184]=tz,tC[185]=tu)', 'tC[183]=nq,tC[184]=tz,tC[257]=e3.navigationState,tC[185]=tu)'),
 ],CHAT:[
  change('V=(0,i.c)(192),{archiveGroup:Q,conversation:Z', 'V=(0,i.c)(193),{archiveGroup:Q,conversation:Z'),
  change('V[136]!==e7||V[137]!==eh?(U=', 'V[136]!==e7||V[137]!==eh||V[192]!==ed?(U='),
  change('getMenuItems:e$&&!eS?tc:void 0,nativeOverlays:eN', 'getMenuItems:e7?tc:e$&&!eS?tc:void 0,nativeOverlays:eN'),
  change('pinAction:e7?{ariaLabel:eB.formatMessage(e8),isPinned:eQ,onClick:()=>{ts(),(0,ez.xU)({scope:ew,conversation:{...Z,title:ta()}}).catch(to)}}:void 0', 'pinAction:e7?{section:tc}:void 0'),
  change('V[136]=e7,V[137]=eh,V[138]=U)', 'V[136]=e7,V[137]=eh,V[192]=ed,V[138]=U)'),
 ]}
def build(source,output,asar_tools,manual_short_recents=False):
 for name in ('repack_asar.py','asar_integrity.py'):
  if not (asar_tools/name).is_file():raise ValueError(f'Missing {name} in --asar-tools: {asar_tools}')
 sys.path.insert(0,str(asar_tools))
 from repack_asar import create,read_index,walk_entries
 from asar_integrity import ASAR,FRAMEWORK,KEY,MAGIC,bundle_integrity,integrity_section
 if output.exists() or source.resolve()==output.resolve():raise ValueError('Use a new output app')
 # Both baseline components must already be ad hoc; never weaken an original signed app.
 for p in (source,source/'Contents/Frameworks/Codex Framework.framework'):
  info=subprocess.run(['codesign','-dv','--verbose=4',str(p)],capture_output=True,text=True,check=True).stderr
  if 'flags=0x2(adhoc)' not in info:raise ValueError(f'Unexpected signing flags for {p}')
 for relative, expected in {
  'Contents/MacOS/ChatGPT':'256a2c429d944a1d0b8d1252741bb872051bc7d1274a3fe776da20ed96d87d22',
  'Contents/Frameworks/Codex Framework.framework/Versions/Current/Codex Framework':'a10856fec715794c0af232e7a11a359c59f39978968b2385ad27886dd46f7e93',
 }.items():
  if hashlib.sha256((source/relative).read_bytes()).hexdigest()!=expected:raise ValueError('Unexpected baseline executable')
 with (source/ASAR).open('rb') as baseline:
  if hashlib.file_digest(baseline,'sha256').hexdigest()!=BASELINE_ASAR_SHA256:
   raise ValueError('Unexpected baseline app.asar checksum')
 def entitlements(p):
  return subprocess.run(['codesign','-d','--entitlements',':-',str(p)],capture_output=True,check=True).stdout
 old=bundle_integrity(source)
 with TemporaryDirectory(prefix='section-build-',dir=output.parent) as tmp:
  tmp=Path(tmp);archive=tmp/'app.asar';changes=edits()
  if manual_short_recents:
   changes[CHAT].append(SHORT_RECENTS_PAGING)
  result=create(source/ASAR,archive,{'sourceHeaderHash':HEADER,'entries':changes})
  with archive.open('rb') as f:
   idx,start,header=read_index(f); entries=dict(walk_entries(idx))
   for name in (ROW,CHAT):
    e=entries[name];f.seek(start+int(e['offset']));p=tmp/Path(name).name;p.write_bytes(f.read(e['size']));subprocess.run(['node','--check',str(p)],check=True)
  candidate=tmp/output.name;subprocess.run(['/usr/bin/ditto',str(source),str(candidate)],check=True);archive.replace(candidate/ASAR)
  plist=candidate/'Contents/Info.plist';raw=plist.read_bytes();data=plistlib.loads(raw);data['ElectronAsarIntegrity'][KEY]['hash']=header;plist.write_bytes(plistlib.dumps(data,sort_keys=False,fmt=plistlib.FMT_BINARY if raw.startswith(b'bplist') else plistlib.FMT_XML))
  new=bundle_integrity(candidate);framework=(candidate/FRAMEWORK).resolve()
  if not framework.is_relative_to(candidate):raise ValueError('Framework outside candidate')
  with framework.open('r+b') as f:
   pos=integrity_section(f);f.seek(pos)
   if f.read(len(MAGIC)+32)!=MAGIC+old:raise ValueError('Original integrity mismatch')
   f.seek(pos+len(MAGIC));f.write(new)
  for p in (candidate/'Contents/Frameworks/Codex Framework.framework',candidate):
   subprocess.run(['codesign','--force','--sign','-','--preserve-metadata=identifier,entitlements,flags',str(p)],check=True)
   info=subprocess.run(['codesign','-dv','--verbose=4',str(p)],capture_output=True,text=True,check=True).stderr
   if 'flags=0x2(adhoc)' not in info:raise ValueError('Signing flags changed')
  for name in ('', 'Contents/Frameworks/Codex Framework.framework'):
   if entitlements(source/name)!=entitlements(candidate/name):raise ValueError('Entitlements changed')
  subprocess.run(['codesign','--verify','--deep','--strict',str(candidate)],check=True)
  candidate.rename(output)
 print('Verified',result['entriesVerified'],'entries, syntax, signing flags and deep signature:',output)
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('source',type=Path)
 p.add_argument('output',type=Path)
 p.add_argument('--asar-tools',type=Path,default=DEFAULT_TOOLS,help='Override the bundled directory containing repack_asar.py and asar_integrity.py')
 p.add_argument('--manual-short-recents', action='store_true', help='Use Show more on short, populated Recents lists')
 a=p.parse_args()
 build(a.source.resolve(),a.output.resolve(),a.asar_tools.resolve(),a.manual_short_recents)
