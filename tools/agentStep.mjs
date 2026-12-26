import {pacingOptions,runGuideStepWithModel} from '../src/guideStepCore.js'
import {buildAgentNativePrompt,parseAgentNativeModelOutput} from '../src/agentPlannerCore.js'

export {pacingOptions,runGuideStepWithModel}

async function agentNativeStep(input,run,signal){
 const built=buildAgentNativePrompt(input?.context)
 if(built.blocked)return {blocked:built.blocked}
 const data=await run(input,{format:built.format,messages:built.messages},signal)
 return parseAgentNativeModelOutput(data)
}

export async function agentStep(input,run,signal){
 if(input?.mode==='agent_native')return agentNativeStep(input,run,signal)
 return runGuideStepWithModel(input.context,(spec,sig)=>run(input,spec,sig),signal)
}
