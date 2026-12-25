/// <reference path="L:\Downloads\indexnew.html" />
async function _GNPrompt(message, title = "Prompt", defaultValue = "") { // thanks to ggod
    return new Promise(resolve => {
        promptInput(message, (result) => {
            resolve(result);
        }, title, defaultValue);
    })
}
async function _GNPromptText(message, title = "Prompt") {
    return new Promise(resolve => {
        promptText(message, (result) => {
            resolve(result);
        }, title);
    })
}
settings.hidebuttons ??= []
settings.hidebuttons = settings.hidebuttons.filter(item => !(["hide_element", "unhide_element", "display_hidden_list"].includes(item)))
saveSettings()
elements.hide_element = {
    category: "edit",
    color: "#005763",
    tool: function(pixel){},
    behavior: behaviors.SELFDELETE,
    onPlace: behaviors.DO_TICK,
    onSelect: async function(){
        let answer = await _GNPrompt("What element would you like to hide? Refresh for it to take effect.", "hidebuttons.js is asking you...")
        answer = mostSimilarElement(answer)
        settings.hidebuttons.push(answer)
        saveSettings()
    }
}
elements.unhide_element = {
    category: "edit",
    color: "#ffc811",
    tool: function(pixel){},
    behavior: behaviors.SELFDELETE,
    onPlace: behaviors.DO_TICK,
    onSelect: async function(){
        let answer = await _GNPrompt("What element would you like to unhide? Refresh for it to take effect.", "hidebuttons.js is asking you...")
        answer = mostSimilarElement(answer)
        settings.hidebuttons = settings.hidebuttons.filter(item => item !== answer)
        saveSettings()
    }
}
elements.display_hidden_list = {
    category: "edit",
    color: "#a09983",
    tool: function(pixel){},
    behavior: behaviors.SELFDELETE,
    onPlace: behaviors.DO_TICK,
    onSelect: async function(){
        _GNPromptText(JSON.stringify(settings.hidebuttons), "hidebuttons.js is saying...")
    }
}
const oldCreateElementButton = createElementButton
createElementButton = function(element){
    if (settings.hidebuttons.includes(element)){
        return
    }
    return oldCreateElementButton(element)
}
const oldCreateCategoryDiv = createCategoryDiv
createCategoryDiv = function(category){
    let valid = false
    for (let _element in elements){
        if (!settings.hidebuttons.includes(_element) && elements[_element].category === category){
            valid = true
            break
        }
    }
    if (!valid){return}
    return oldCreateCategoryDiv(category)
}