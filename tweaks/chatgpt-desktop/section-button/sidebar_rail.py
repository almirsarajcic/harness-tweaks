"""Build 28661: order the native rail without changing destinations or routes."""

CHAT = 'webview/assets/async/14459.e3d526c839.js'

# Work only on the rendered primary entries. Keep the app's original objects,
# feature gates, account-specific More model, and callbacks untouched.
HELPER = '''function railOrder(items,plugins,space,scheduled,images,imageFromMore){let all=(items??[]).filter(e=>e.id!==space),priority=[];if(items!=null&&!all.some(e=>e.id===images)&&imageFromMore?.id===images)all.push(imageFromMore);for(let id of [scheduled,plugins?.id,images]){if(null==id)continue;let index=all.findIndex(e=>e.id===id);if(index>=0)priority.push(...all.splice(index,1));else if(plugins?.id===id)priority.push(plugins)}return[...priority,...all]}'''


def changes():
    before = 'T?.map(e=>(0,r.jsx)(e0,{item:{...e,isCurrentDestination:et(e),onSelect:()=>er(e)},showCustomizeSidebarAction:!1},e.id)),null!=N&&(0,r.jsx)(e0,{item:{...N,isCurrentDestination:et(N),onSelect:()=>er(N)},showCustomizeSidebarAction:!1})'
    after = 'railOrder(T,N,eR.Ke.space?.destinationId,eD.Z0.automations,eD.Z0.images,_.find(e=>e.id===eD.Z0.images)).map(e=>(0,r.jsx)(e0,{item:{...e,isCurrentDestination:et(e),onSelect:()=>er(e)},showCustomizeSidebarAction:!1},e.id))'
    return {CHAT: [
        {'before': 'function tY(e){let t,n,a,s,u,h,g,m,b,v,C,I=(0,i.c)(24)', 'after': HELPER + 'function tY(e){let t,n,a,s,u,h,g,m,b,v,C,I=(0,i.c)(24)'},
        {'before': before, 'after': after},
        {'before': 'let ec=es.filter(u).map(tJ),ed=j;', 'after': 'es=es.filter(e=>T==null||e.id!==eD.Z0.images);let ec=es.filter(u).map(tJ),ed=j;'},
        {'before': 'let eu=P?.([...ei.values()]);', 'after': 'let eu=P?.([...ei.values()].filter(e=>T==null||e.id!==eD.Z0.images));'},
    ]}
