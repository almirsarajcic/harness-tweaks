import assert from 'node:assert/strict';

const marker = 'ey&&ew?.defaultModel?.isDefault&&!ew.models.some';
const selection = 'K&&E==="local"&&null==R&&null==D&&ew?.models.some(e=>e.model==="gpt-6-luna"&&!e.hidden&&e.supportedReasoningEfforts.some(e=>e.reasoningEffort==="low"))&&(eU={...eU,model:"gpt-6-luna",reasoningEffort:"low"});';

export async function replacements(chunk) {
  const {Yq5H} = await chunk('103037.175637bec5.js');
  const source = String(Yq5H);
  assert.equal(source.split(marker).length, 2, 'Unexpected model picker factory');
  return {Yq5H: source.replace(marker, selection + marker)};
}
