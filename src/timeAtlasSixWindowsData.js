// Prompt: prompts/six-windows.prompt.md

// Shared with the separately bundled V5.59 course. Keep this table dependency-free.
export const sixSlots=Object.freeze({
 太阴:'亥子丑',少阴:'子丑寅',厥阴:'丑寅卯',
 少阳:'寅卯辰',太阳:'巳午未',阳明:'申酉戌'
})
const names=Object.keys(sixSlots)
export const windowColumns=Array.from('亥子丑寅卯辰巳午未申酉戌',branch=>({
 branch,names:names.filter(name=>sixSlots[name].includes(branch))
}))
