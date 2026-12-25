import {checked} from '../src/chatKnowledge.js'
import {buildChatPrompt} from '../src/chatPromptCore.js'
export async function chat(input,run,signal){
 const built=buildChatPrompt(input,checked)
 if(built.insufficient)return {insufficient:true}
 const data=await run({provider:'deepseek',consent:true},{messages:built.messages},signal)
 if(data?.insufficient===true)return {insufficient:true}
 return checked(data,built.cards)
}
