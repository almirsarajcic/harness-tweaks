import assert from 'node:assert/strict';

const marker = 'ey&&eM?.defaultModel?.isDefault&&!eM.models.some';
const selection = 'Y&&null==E&&M==="local"&&null==N&&null==O&&eM?.models.some(e=>e.model==="gpt-6-luna"&&!e.hidden&&e.supportedReasoningEfforts.some(e=>e.reasoningEffort==="low"))&&(eU={...eU,model:"gpt-6-luna",reasoningEffort:"low"}),';

export async function replacements(chunk) {
  const {GjiL} = await chunk('4635.ff18bc4fdd.js');
  const source = String(GjiL);
  assert.equal(source.split(marker).length, 2, 'Unexpected 41015 model picker factory');
  assert(source.includes('managedNewThreadModelSettings:O,preferredCodingSettings:D,draftModelSettings:N'), 'Unexpected 41015 model settings bindings');
  assert(source.includes('isNewThreadDraft:$'), 'Unexpected 41015 draft binding');
  return {GjiL: source.replace(marker, selection + marker)};
}
