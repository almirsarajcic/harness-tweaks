#!/usr/bin/env python3
"""Build an offline 28661 ASAR fixture; never modifies an application bundle."""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree

from composer_mentions import changes as composer_mentions_changes
from workflow_fork_demo import changes as workflow_fork_demo_changes
from multi_select import changes as multi_select_changes
from section_navigation import changes as section_navigation_changes
from sidebar_rail import changes as sidebar_rail_changes
from hide_your_dot import changes as hide_your_dot_changes
from project_base_actions import changes as project_base_actions_changes
from base_chat_actions import changes as base_chat_actions_changes
from base_title_binding import changes as base_title_binding_changes

DEFAULT_TOOLS = Path(__file__).resolve().parent / "asar-tools"
HEADER = '1778e5de50bb50f6e6fcd879d3c48b25bbe73dc001c6877ec5de04a67990ee4f'
ROW = 'webview/assets/async/364303.020d70cb36.js'
CHAT = 'webview/assets/async/14459.e3d526c839.js'
NATIVE_MENU = 'webview/assets/async/209376.fa9ee8bce7.js'

def change(before,after): return {'before':before,'after':after}
# Wrap the app's own menu items, retaining their callbacks and checkbox state.
helper='function orderRowMenu(items){let top=["fork","move-thread-to-project","move-to-project"].flatMap(id=>items.filter(e=>e.id===id)),rest=items.filter(e=>!top.includes(e));while(rest[0]?.type==="separator")rest.shift();return top.length&&rest.length?[...top,{id:"row-priority-separator",type:"separator"},...rest]:[...top,...rest]}function copyRowButton(copy){return(0,a.jsx)(ev.$,{color:"secondary",variant:"transparent",size:"3xs",uniform:!0,"aria-label":"Copy deep link",onPointerDown:e=>e.stopPropagation(),onClick:e=>{e.stopPropagation();copy()},children:(0,a.jsx)(w.ibM,{})})}function sectionButton(getItems){return(0,a.jsx)("span",{onPointerDown:e=>e.stopPropagation(),onClick:e=>e.stopPropagation(),onKeyDown:e=>e.stopPropagation(),children:(0,a.jsx)(x.t,{trigger:"click",align:"start",contentWidth:"xs",getItems:async()=>((await getItems())?.find(e=>e.id==="move-to-custom-section")?.submenu??[]),children:(0,a.jsx)(ev.$,{color:"secondary",variant:"transparent",size:"3xs",uniform:!0,"aria-label":"Section","aria-haspopup":"menu",children:STOCK_SECTION_ICON})})})}'

def stock_section_icon(archive, data_start, entries, *, menu=NATIVE_MENU, jsx="a"):
    entry = entries[menu]
    archive.seek(data_start + int(entry['offset']))
    data = archive.read(entry['size'])
    if hashlib.sha256(data).hexdigest() != entry['integrity']['hash']:
        raise ValueError('Native Section menu chunk digest did not match')
    match = re.search(r"M6Mw\(e\)\{e\.exports='(<svg.*?</svg>)", data.decode())
    if match is None:
        raise ValueError('The stock Section glyph is missing')
    svg = ElementTree.fromstring(match.group(1).replace(r'\n', '\n'))
    paths = []
    for node in svg:
        if not node.tag.endswith('}path'):
            raise ValueError('Unexpected element in the stock Section glyph')
        paths.append(f'(0,{jsx}.jsx)("path",{json.dumps(node.attrib)})')
    if len(paths) != 6 or svg.get('viewBox') != '0 0 16 16':
        raise ValueError('The stock Section glyph has an unexpected shape')
    return f'(0,{jsx}.jsxs)("svg",{{width:16,height:16,viewBox:"0 0 16 16","aria-hidden":true,children:[' + ','.join(paths) + ']})'


def chat_row_changes(section_icon):
 return {ROW:[
 change('function eR(e){let t,n,i,l,s,d,c,h=(0,o.c)(32)',helper.replace('STOCK_SECTION_ICON',section_icon)+'function eR(e){let t,n,i,l,s,d,c,h=(0,o.c)(33)'),
 change('i=null==C?[]:[{id:"thread-pin-action"','i=null==C||C.section?[]:[{id:"thread-pin-action"'),
 change('h[16]!==j?(l=null!=v&&(null==b||j)?','h[16]!==j||h[32]!==!!C?.section?(l=null!=v&&(null==b||j&&!C?.section)?'),
 change('h[16]=j,h[17]=l)', 'h[16]=j,h[32]=!!C?.section,h[17]=l)'),
 change('let L=null==C?U:null;', 'let L=C?.section?(0,a.jsxs)(a.Fragment,{children:[copyRowButton(C.copy),sectionButton(C.section)]}):null==C?U:null;'),
 change('getItems:b,loading:y,onBeforeOpen:I', 'getItems:async()=>orderRowMenu(await b()),loading:y,onBeforeOpen:I'),
 change('nT=tg&&tV&&!tb', 'nT=!tb&&!tN'),
 change('getMenuItems:nM||tN?()=>nj("row-actions"):void 0,onBeforeOpen:tN?', 'getMenuItems:nT?()=>nj("context-menu"):nM||tN?()=>nj("row-actions"):void 0,onBeforeOpen:tN?'),
 change('pinAction:nT?{ariaLabel:tM.formatMessage(tm?J.LP:J.a5),isPinned:tm,onClick:()=>{(0,es.L)(tk,r,!tm)}}:void 0',
        'pinAction:nT?{section:()=>nj("context-menu"),copy:()=>(0,E.hx)(r,tL,(0,eu.p)(tk,tL,r))}:void 0'),
 ], CHAT:[
 change('lG=n("xKUC"),lB=n("tNq4")', 'lG=n("xKUC"),copyChatDeepLink=n("aepO").lW,lB=n("tNq4")'),
 change('getMenuItems:eG&&!eu?e6:void 0,onMenuOpenChange:n,onPointerLeave:a,',
        'getMenuItems:eW&&!eu?e6:eG&&!eu?e6:void 0,onMenuOpenChange:n,onPointerLeave:a,'),
 change('pinAction:e$?{ariaLabel:ew.formatMessage(eq),isPinned:eL,onClick:()=>{e5(),(0,nn.xU)({scope:eg,conversation:{...R,title:e0()}}).catch(e4)}}:void 0',
        'pinAction:eW&&!eu?{section:e6,copy:()=>R?.id&&copyChatDeepLink(`https://chatgpt.com/c/${encodeURIComponent(R.id)}`)}:void 0'),
 ]}


def selected_tweaks(available):
    selection = os.environ.get("CHATGPT_TWEAK_SET")
    if selection is None:
        excluded = {
            name for name, flag in (
                ("hide-dot-new-chat", "CHATGPT_TWEAK_HIDE_DOT"),
                ("base-actions", "CHATGPT_TWEAK_BASE_ACTIONS"),
            )
            if os.environ.get(flag) == "0"
        }
        return set(available) - excluded

    selected = {name.strip() for name in selection.split(",")}
    if not selected <= available.keys():
        raise ValueError(f"Unknown or empty CHATGPT_TWEAK_SET entry. Choose from: {', '.join(available)}")
    if "base-actions" in selected and "chat-row-actions" not in selected:
        raise ValueError("base-actions requires chat-row-actions in CHATGPT_TWEAK_SET")
    return selected


def changes(section_icon):
    available = {
        "chat-row-actions": (lambda: chat_row_changes(section_icon),),
        "composer-mentions": (composer_mentions_changes,),
        "multi-select": (multi_select_changes,),
        "section-navigation": (section_navigation_changes,),
        "sidebar-rail": (sidebar_rail_changes,),
        "hide-dot-new-chat": (hide_your_dot_changes,),
        "base-actions": (project_base_actions_changes, base_chat_actions_changes, base_title_binding_changes),
    }
    selected = selected_tweaks(available)
    replacements = {}
    for tweak, contributors in available.items():
        if tweak in selected:
            for contributor in contributors:
                for name, rules in contributor().items():
                    replacements.setdefault(name, []).extend(rules)
    if "base-actions" in selected and os.environ.get("CHATGPT_TWEAK_WORKFLOW_DEMO") == "1":
        for name, rules in workflow_fork_demo_changes().items():
            replacements.setdefault(name, []).extend(rules)
    return replacements

def build(source, output, asar_tools, *, header=HEADER, archive_rules=None):
    if output.exists() or source == output or output.suffix != '.asar':
        raise ValueError('Choose a new separate .asar output')
    if not (asar_tools / 'repack_asar.py').is_file():
        raise ValueError('Pass the folder containing repack_asar.py with --asar-tools')
    sys.path.insert(0, str(asar_tools))
    from repack_asar import create, read_index, walk_entries

    with TemporaryDirectory(prefix='section-check-', dir=output.parent) as temporary:
        directory = Path(temporary)
        fixture = directory / 'fixture.asar'
        with source.open('rb') as archive:
            index, start, original_hash = read_index(archive)
            if original_hash != header:
                raise ValueError(f'Unexpected source ASAR header digest: {original_hash}')
            entries = dict(walk_entries(index))
            replacements = (changes(stock_section_icon(archive, start, entries))
                            if archive_rules is None else archive_rules(archive, start, entries))
        result = create(source, fixture, {'sourceHeaderHash': header, 'entries': replacements})
        with fixture.open('rb') as archive:
            index, start, _ = read_index(archive)
            entries = dict(walk_entries(index))
            for name in replacements:
                entry = entries[name]
                archive.seek(start + int(entry['offset']))
                chunk = directory / Path(name).name
                chunk.write_bytes(archive.read(entry['size']))
                subprocess.run(['node', '--check', str(chunk)], check=True)
        os.link(fixture, output)
    print(f"Offline fixture verified: {result['entriesVerified']} archive entries and {len(replacements)} changed chunks: {output}")

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--asar-tools', type=Path, default=DEFAULT_TOOLS)
    args = parser.parse_args()
    build(args.source.resolve(), args.output.resolve(), args.asar_tools.resolve())
