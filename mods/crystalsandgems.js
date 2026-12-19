/// <reference path="L:\Downloads\index.html" />
function weightedAverage(num1, num2, weight){
    return ((weight * num1)+((1-weight)*num2))
}
function weightedAverageColor(col1, col2, weight){
    return {
        r: Math.round(weightedAverage(col1.r, col2.r, weight)),
        g: Math.round(weightedAverage(col1.g, col2.g, weight)),
        b: Math.round(weightedAverage(col1.b, col2.b, weight))
    }
}
function generateDebris(element, suffix){
    let newColor = []
    if (typeof elements[element].color == "object"){
        for (let color of elements[element].color){
            newColor.push(RGBToHex(weightedAverageColor(hexToRGB(color), hexToRGB("#120036"), 0.9)))
        }
    } else {
        newColor = RGBToHex(weightedAverageColor(hexToRGB(elements[element].color), hexToRGB("#120036"), 0.9))
    }
    elements[`${element}_${suffix}`] = {
        color: [...newColor],
        behavior: behaviors.POWDER,
        category: "states",
        state: "solid",
        ...Object.fromEntries(
            ["tempHigh", "stateHigh", "tempLow", "stateLow", "hardness", "density"].filter((key) => elements[element][key] !== undefined).map((key) => [key, elements[element][key]])
        )
    }
    if (elements[element].reactions){
        elements[`${element}_${suffix}`].reactions = elements[element].reactions
    }
    elements[element].breakInto = `${element}_${suffix}`
}
elements.bismuthinite = {
    color: ["#D4AF78", "#BC9A69", "#A4865A", "#8D734C", "#77603E", "#614E31", "#4C3C24"],
    behavior: behaviors.WALL,
    category: "crystals and gems",
    hardness: 0.15,
    tempHigh: 685,
    density: 6780,
    forceAutoGen: true,
    stateHigh: "molten_bismuthinite"
}
generateDebris("bismuthinite", "debris")
elements.molten_bismuthinite = {
    tick: function(pixel){
        if (Math.random() < 1e-7 * 1.01158**pixel.temp){
            changePixel(pixel, "molten_bismuth")
            releaseElement(pixel, "sulfur_gas")
        }
    }
}
elements.molten_bismuth = {
    color: ["#ee8d63", "#ef7e5e", "#f06e5c", "#f05c5c"],
    behavior: behaviors.MOLTEN,
    hidden: true,
    category: "states",
    state: "liquid",
    temp: 280,
    tick: function(pixel){
        if (pixel.temp <= 261.4){
            pixel.tHue = ((pixelTicks*1.5)%360)/360;
            let bismuthsum = 0;
            for (var i = 0; i < squareCoords.length; i++) {
                var coord = squareCoords[i];
                var x = pixel.x+coord[0];
                var y = pixel.y+coord[1];
                if (!isEmpty(x, y, true)){
                    if (pixelMap[x][y].element == "bismuth"){
                        bismuthsum += 1;
                    }
                }
            }
            if (pixel.temp <= 210){
                changePixel(pixel, "bismuth");
                return;
            }
            if (Math.random() < [0.003, 0.8,0.3,0.2,0.003,0.002,0.002,0.4,0.4][bismuthsum]){
                changePixel(pixel, "bismuth")
                var rgbResult = HSVtoRGB(pixel.tHue, 0.5-(Math.random()/3), 0.9-((8-bismuthsum)/20));
                const hexR = rgbResult.r.toString(16).padStart(2, '0');
                const hexG = rgbResult.g.toString(16).padStart(2, '0');
                const hexB = rgbResult.b.toString(16).padStart(2, '0');
                const hexCode = `#${hexR}${hexG}${hexB}`;
                pixel.color = pixelColorPick(pixel, hexCode)
            }
        }
    },
    density: 10049,
    reactions: {
        sulfur: {elem1: "bismuthinite", elem2: null, chance: 0.01},
        sulfur_gas: {elem1: "bismuthinite", elem2: null, chance: 0.01},
        molten_sulfur: {elem1: "bismuthinite", elem2: null, chance: 0.01}
    }
}
elements.bismuth = {
    color: ["#818181","#989898","#b0b0b0","#c9c9c9"],
    behavior: behaviors.WALL,
    category: "crystals and gems",
    tempHigh: 271.4,
    stateHigh: "molten_bismuth",
    density: 9780,
    state: "solid",
    reactions: {
        sulfur: {elem1: "bismuthinite", elem2: null, chance: 0.01},
        sulfur_gas: {elem1: "bismuthinite", elem2: null, chance: 0.01},
        molten_sulfur: {elem1: "bismuthinite", elem2: null, chance: 0.01}
    }
}
generateDebris("bismuth", "scrap")
function RGBtoHSV(r, g, b) {
    if (arguments.length === 1) {
        g = r.g, b = r.b, r = r.r;
    }
    var max = Math.max(r, g, b), min = Math.min(r, g, b),
        d = max - min,
        h,
        s = (max === 0 ? 0 : d / max),
        v = max / 255;

    switch (max) {
        case min: h = 0; break;
        case r: h = (g - b) + d * (g < b ? 6: 0); h /= 6 * d; break;
        case g: h = (b - r) + d * 2; h /= 6 * d; break;
        case b: h = (r - g) + d * 4; h /= 6 * d; break;
    }

    return {
        h: h,
        s: s,
        v: v
    };
}
function HSVtoRGB(h, s, v) {
    var r, g, b, i, f, p, q, t;
    if (arguments.length === 1) {
        s = h.s, v = h.v, h = h.h;
    }
    i = Math.floor(h * 6);
    f = h * 6 - i;
    p = v * (1 - s);
    q = v * (1 - f * s);
    t = v * (1 - (1 - f) * s);
    switch (i % 6) {
        case 0: r = v, g = t, b = p; break;
        case 1: r = q, g = v, b = p; break;
        case 2: r = p, g = v, b = t; break;
        case 3: r = p, g = q, b = v; break;
        case 4: r = t, g = p, b = v; break;
        case 5: r = v, g = p, b = q; break;
    }
    return {
        r: Math.round(r * 255),
        g: Math.round(g * 255),
        b: Math.round(b * 255)
    };
}
elements.alga.reactions.water = {elem1:["alumina","gallium"], elem2:"hydrogen", chance:0.01}
elements.aluminum.reactions ??= {}
elements.aluminum.reactions.oxygen = {elem1: "alumina", elem2: null, chance:0.01}
elements.alumina = {
    hoverStat: function(pixel){
        if (pixel.crystalType){
            return pixel.crystalType.toUpperCase()
        }
        return ""
    },
    color: "#ffffff",
    behavior: behaviors.SUPPORT,
    tempHigh: 2050,
    forceAutoGen: true,
    stateHigh: "molten_alumina",
    density: 3970,
    category: "powders",
    state: "solid"
}
let globalCrystalSeeds = {}
let crystalID = 0
function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
function mapToBand(value, bandWidth, center){
    return center - bandWidth + value * 2 * bandWidth;
}
function addSeed(pixel, crystalType, density, size){
    globalCrystalSeeds[crystalID] = {}
    let seedID = crystalID
    crystalID++
    globalCrystalSeeds[seedID].x = pixel.x
    globalCrystalSeeds[seedID].y = pixel.y
    switch(crystalType){
        case "manhattan voronoi":{
            globalCrystalSeeds[seedID].points = []
            for (let i = 0; i < density; i++){
                globalCrystalSeeds[seedID].points.push({
                    x: Math.random()*2*size + globalCrystalSeeds[seedID].x - size,
                    y: Math.random()*2*size + globalCrystalSeeds[seedID].y - size,
                    r: Math.random()
                })
            }
            globalCrystalSeeds[seedID].getGrain = function(pixel){
                const crystal = globalCrystalSeeds[seedID];
                if (manhattanDistance(pixel.x, pixel.y, crystal.x, crystal.y) > size){return false}
                crystal.lifespan = 1000
                let smallestDist = Infinity
                let returnPoint = {}
                for (let point of crystal.points){
                    if (manhattanDistance(point.x, point.y, pixel.x, pixel.y) < smallestDist){
                        smallestDist = manhattanDistance(point.x, point.y, pixel.x, pixel.y)
                        returnPoint = point
                    }
                }
                return returnPoint.r
            }
            globalCrystalSeeds[seedID].tick = function(crystal){
                crystal.lifespan ??= 1000
                crystal.lifespan--
                if (crystal.lifespan <= 0){
                    for (let _pixel of currentPixels){
                        if (_pixel._c === seedID){
                            delete _pixel._c
                        }
                    }
                    delete globalCrystalSeeds[seedID]
                }
            }
            break
        }
        case "linear":{
            globalCrystalSeeds[seedID].slope = [getRandomInt(-5, 5), ["x", "y"][getRandomInt(0, 1)]]
            const listSize = 2*density+1
            const bandWidth = 0.2
            globalCrystalSeeds[seedID].values = Array.from({length: listSize}, (c => () => mapToBand(Math.random(), bandWidth, c))(bandWidth + Math.random() * (1 - 2 * bandWidth)));
            globalCrystalSeeds[seedID].getGrain = function (pixel) {
                const crystal = globalCrystalSeeds[seedID];
                const dx = pixel.x - crystal.x
                const dy = pixel.y - crystal.y
                const [m, axis] = crystal.slope
                const xwise = axis === "x"
                const n = Math.abs(m), s = Math.sign(m), h = Math.floor(n / 2)
                let offset1;
                if (n === 0) offset1 = xwise ? dy : dx;
                else if (xwise) offset1 = dy - Math.floor((s * dx + h) / n);
                else offset1 = dx - Math.floor((s * dy + h) / n);
                const along = xwise ? dx : dy;
                if (Math.abs(offset1) > density) return false;
                if (Math.abs(along) > size - Math.abs(offset1)) return false;
                return crystal.values[offset1 + density];
            }
            globalCrystalSeeds[seedID].tick = function(crystal){
                crystal.lifespan ??= 1000
                crystal.lifespan--
                if (crystal.lifespan <= 0){
                    for (let _pixel of currentPixels){
                        if (_pixel._c === seedID){
                            delete _pixel._c
                        }
                    }
                    delete globalCrystalSeeds[seedID]
                }
            }
            break
        }
        case "cubic":{
            const _crystal = globalCrystalSeeds[seedID]
            _crystal.start = pixelTicks
            _crystal.size = 1
            const bandWidth = 0.3
            _crystal.color = bandWidth + Math.random() * (1 - 2 * bandWidth)
            _crystal.tick = function(crystal){
                _crystal.size = Math.min(1 + Math.floor((pixelTicks-_crystal.start)/size), density)
                crystal.lifespan ??= 1000
                crystal.lifespan--
                if (crystal.lifespan <= 0){
                    for (let _pixel of currentPixels){
                        if (_pixel._c === seedID){
                            delete _pixel._c
                        }
                    }
                    delete globalCrystalSeeds[seedID]
                }
            }
            _crystal.getGrain = function(pixel){
                if (manhattanDistance(pixel.x, pixel.y, _crystal.x, _crystal.y) > _crystal.size){return false}
                const dx = Math.sign(pixel.x-_crystal.x)+1
                const dy = Math.sign(pixel.y-_crystal.y)+1
                let value = 0
                switch(3*dx + dy){
                    case 0:
                        value = 1
                        break
                    case 1:
                        value = 0.8
                        break
                    case 2:
                        value = 0.4
                        break
                    case 3:
                        value = 0.8
                        break
                    case 4:
                        value = 0.5
                        break
                    case 5:
                        value = 0.2
                        break
                    case 6:
                        value = 0.4
                        break
                    case 7:
                        value = 0.2
                        break
                    case 8:
                        value = 0
                        break
                }
                return mapToBand(value, 0.2, _crystal.color)
            }
            break
        }
    }
}
runEveryTick(function(){
    for (let c in globalCrystalSeeds){
        let crystal = globalCrystalSeeds[c]
        crystal.tick(crystal)
    }
})
function manhattanDistance(x1, y1, x2, y2){
    return Math.abs(x2-x1) + Math.abs(y2-y1)
    //return Math.sqrt((x1-x2)**2 + (y1-y2)**2) // we do a bit of trolling
}
function touchingElementRule(pixel, element, rule){
    for (let i of squareCoords){
        let x = pixel.x + i[0]
        let y = pixel.y + i[1]
        if (!isEmpty(x, y, true) && pixelMap[x][y].element == element && rule(pixel, pixelMap[x][y])){
            return pixelMap[x][y]
        }
    }
    return false
}
function colorValueClamp(value){
    return Math.round(Math.min(Math.max(value, 0), 255))
}
const impurityAliases = {
    "chromium": "chromium",
    "chromium_scrap": "chromium",
    "chromium_debris": "chromium",
    "molten_chromium": "chromium",
    "iron": "iron",
    "molten_iron": "iron",
    "iron_scrap": "iron",
    "iron_debris": "iron",
    "titanium": "titanium",
    "molten_titanium": "titanium",
    "titanium_scrap": "titanium",
    "titanium_debris": "titanium",
    "magnesium_oxide": "magnesium_oxide",
    "molten_magnesium_oxide": "magnesium_oxide"
}
function hexToRGBColor(hex){
    let rgb = hexToRGB(hex)
    return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
}
elements.molten_alumina = {
    hoverStat: function(pixel){
        if (pixel.crystalType){
            return pixel.crystalType.toUpperCase()
        }
        return ""
    },
    tick: function(pixel){
        pixel.impurities ??= {}
        let crystalColor = ["#ffffff","#949494"]
        pixel.crystalType = "white sapphire"
        if (pixel.impurities.chromium && pixel.impurities.iron && pixel.impurities.titanium){
            crystalColor = ["#8841da","#421377"]
            pixel.crystalType = "purple sapphire"
        }
        else if (pixel.impurities.iron && pixel.impurities.titanium){
            crystalColor = ["#03009e","#3b93e6"]
            pixel.crystalType = "sapphire"
        }
        else if (pixel.impurities.chromium){
            crystalColor = ["#c50000","#e25b5b"]
            pixel.crystalType = "ruby"
        }
        else if (pixel.impurities.iron){
            crystalColor = ["#dff04d","#809e34"]
            pixel.crystalType = "yellow-green sapphire"
        }
        if (pixel.temp < 2010){
            changePixel(pixel, "alumina")
            let newColor = weightedAverageColor(hexToRGB(crystalColor[0]),hexToRGB(crystalColor[1]), Math.random())
            pixel.color = hexToRGBColor(RGBToHex([newColor.r, newColor.g, newColor.b]))
        }
        else if (pixel.temp < 2045){
            if (Math.random() < 0.00001){
                addSeed(pixel, "manhattan voronoi", 80, 15)
                pixel._c = crystalID - 1
                changePixel(pixel, "corundum")
                let newColor = weightedAverageColor(hexToRGB(crystalColor[0]),hexToRGB(crystalColor[1]), globalCrystalSeeds[pixel._c].getGrain(pixel))
                //console.log(newColor)
                pixel.color = hexToRGBColor(RGBToHex([newColor.r, newColor.g, newColor.b]))
            }
            if (Math.random() < 0.01){
                let otherPixel = touchingElementRule(pixel, "corundum", function(pixel, pixel2){
                    let seed = globalCrystalSeeds[pixel2._c]
                    if (typeof seed == "undefined"){return false}
                    return globalCrystalSeeds[pixel2._c].getGrain(pixel) !== false
                })
                if (otherPixel){
                    pixel._c = otherPixel._c
                    changePixel(pixel, "corundum")
                    let newColor = weightedAverageColor(hexToRGB(crystalColor[0]),hexToRGB(crystalColor[1]), globalCrystalSeeds[pixel._c].getGrain(pixel))
                    pixel.color = hexToRGBColor(RGBToHex([newColor.r, newColor.g, newColor.b]))
                }
            }
        } else {
            for (let i of squareCoords){
                let x = pixel.x + i[0]
                let y = pixel.y + i[1]
                if (!isEmpty(x, y, true)){
                    let otherPixel = pixelMap[x][y]
                    let impurity = impurityAliases[otherPixel.element]
                    if (["titanium", "chromium", "magnesium_oxide", "iron"].includes(impurity)){
                        pixel.impurities[impurity] = true
                        if (Math.random() < 0.002){
                            deletePixel(x, y)
                        }
                        if (pixel.impurities["magnesium_oxide"]){changePixel(pixel, "molten_spinel")}
                    }
                }
            }
        }
    },
    tempLow: null
}
elements.corundum = {
    color: "#dadada",
    behavior: behaviors.WALL,
    category: "crystals and gems",
    tempHigh: 2050,
    stateHigh: "molten_alumina",
    density: elements.alumina.density,
    state: "solid",
    hardness: 0.9,
    breakInto: "alumina",
    breakIntoColorMultiplier: [0.9, 0.9, 0.9],
    hoverStat: function(pixel){
        if (pixel.crystalType){
            return pixel.crystalType.toUpperCase()
        }
        return ""
    },
}
elements.titanium = {
    color: ["#463939", "#4F4545", "#585151", "#625E5E", "#6B6B6B"],
    behavior: behaviors.WALL,
    category: "solids",
    state: "solid",
    density: 4506,
    tempHigh: 1668,
    hardness: 0.97,
    stateHigh: "molten_titanium",
    forceAutoGen: true,
    conduct: 0.95
}
generateDebris("titanium", "scrap")
elements.chromium = {
    color: ["#DAE6E7", "#CCE0E2", "#BED9DD", "#B0D3D9", "#A2CCD5"],
    behavior: behaviors.WALL,
    category: "solids",
    state: "solid",
    density: 7190,
    tempHigh: 1907,
    stateHigh: "molten_chromium",
    forceAutoGen: true,
    hardness: 0.78,
    conduct: 0.93
}
generateDebris("chromium", "scrap")
elements.rutile = {
    color: ["#270101", "#420302", "#5F0504", "#7E0A06", "#9E0F07"],
    behavior: behaviors.WALL,
    category: "crystals and gems",
    tempHigh: 1843,
    forceAutoGen: true,
    stateHigh: "molten_titanium_dioxide",
    density: 4230,
    hardness: 0.65,
    state: "solid"
}
elements.titanium_dioxide = {
    color: "#ffe6e6",
    behavior: behaviors.POWDER,
    category: "powders",
    tempHigh: 1843,
    stateHigh: "molten_titanium_dioxide",
    forceAutoGen: true,
    density: 4230,
    hardness: 0.65,
    state: "solid",
    reactions: {
        "nut_oil": {elem1: null, elem2: "dye", color2: "#ffffff"},
        "magnesium": {elem1: "titanium_scrap", elem2: "magnesium_oxide", tempMin: 300}
    }
}
elements.magnesium_oxide = {
    color: "#fffedc",
    behavior: behaviors.POWDER,
    category: "powders",
    tempHigh: 2852,
    density: 3600,
    hardness: 0.3,
    state: "solid",
    reactions: {
        "dirty_water": {elem1: "slag", elem2: "water"},
        "cement": {elem1: null, elem2: "insulation"},
        "charcoal": {elem1: "magnesium", elem2: "carbon_dioxide", tempMin: 900},
        "diamond": {elem1: "magnesium", elem2: "carbon_dioxide", tempMin: 900}
    }
}
elements.molten_titanium_dioxide = {
    tempLow: null,
    tick: function(pixel){
        crystalColor = ["#270101", "#9E0F07"]
        if (pixel.temp < 1800){
            changePixel(pixel, "titanium_dioxide")
            let newColor = weightedAverageColor(hexToRGB(crystalColor[0]),hexToRGB(crystalColor[1]), Math.random())
            pixel.color = hexToRGBColor(RGBToHex([newColor.r, newColor.g, newColor.b]))
        }
        else if (pixel.temp < 1840){
            if (Math.random() < 0.00001){
                addSeed(pixel, "linear", 4, 20)
                pixel._c = crystalID - 1
                changePixel(pixel, "rutile")
                let newColor = weightedAverageColor(hexToRGB(crystalColor[0]),hexToRGB(crystalColor[1]), globalCrystalSeeds[pixel._c].getGrain(pixel))
                pixel.color = hexToRGBColor(RGBToHex([newColor.r, newColor.g, newColor.b]))
                return
            }
            if (Math.random() < 0.01){
                let otherPixel = touchingElementRule(pixel, "rutile", function(pixel, pixel2){
                    let seed = globalCrystalSeeds[pixel2._c]
                    if (typeof seed == "undefined"){return false}
                    return globalCrystalSeeds[pixel2._c].getGrain(pixel) !== false
                })
                if (otherPixel){
                    pixel._c = otherPixel._c
                    changePixel(pixel, "rutile")
                    //console.log(globalCrystalSeeds[pixel._c].getGrain(pixel))
                    let newColor = weightedAverageColor(hexToRGB(crystalColor[0]),hexToRGB(crystalColor[1]), globalCrystalSeeds[pixel._c].getGrain(pixel))
                    pixel.color = hexToRGBColor(RGBToHex([newColor.r, newColor.g, newColor.b]))
                }
            }
        }
    }
}
elements.spinel = {
    color: ["#550B18", "#7D1A31", "#A82A50", "#D33C73", "#FF4F9B"],
    behavior: behaviors.SOLID,
    category: "crystals and gems",
    tempHigh: 2135,
    stateHigh: "molten_spinel",
    forceAutoGen: true,
    density: 3580,
    hardness: 0.78,
    state: "solid",
    hoverStat: function(pixel){
        if (pixel.crystalType){
            return pixel.crystalType.toUpperCase()
        }
        return ""
    },
    onPlace: function(pixel){
        pixel.impurities ??= {"chromium": true}
    }
}
elements.molten_spinel = {
    tempLow: null,
    hoverStat: function(pixel){
        if (pixel.crystalType){
            return pixel.crystalType.toUpperCase()
        }
        return ""
    },
    tick: function(pixel){
        pixel.impurities ??= {}
        let crystalColor = ["#ffffff","#949494"]
        pixel.crystalType = "white spinel"
        if (pixel.impurities.chromium && pixel.impurities.iron){
            crystalColor = ["#EFB20A","#781301"]
            pixel.crystalType = "orange spinel"
        }
        else if (pixel.impurities.iron){
            crystalColor = ["#564AD2","#252348"]
            pixel.crystalType = "purple spinel"
        }
        else if (pixel.impurities.chromium){
            crystalColor = ["#FF4F9B","#550B18"]
            pixel.crystalType = "red spinel"
        }
        if (pixel.temp < 2080){
            changePixel(pixel, "spinel")
            let newColor = weightedAverageColor(hexToRGB(crystalColor[0]),hexToRGB(crystalColor[1]), Math.random())
            pixel.color = hexToRGBColor(RGBToHex([newColor.r, newColor.g, newColor.b]))
        }
        else if (pixel.temp < 2130){
            if (Math.random() < 0.00001){
                addSeed(pixel, "cubic", 50, 60)
                pixel._c = crystalID - 1
                changePixel(pixel, "spinel")
                let newColor = weightedAverageColor(hexToRGB(crystalColor[0]),hexToRGB(crystalColor[1]), globalCrystalSeeds[pixel._c].getGrain(pixel))
                //console.log(newColor)
                pixel.color = hexToRGBColor(RGBToHex([newColor.r, newColor.g, newColor.b]))
            }
            if (Math.random() < 0.1){
                let otherPixel = touchingElementRule(pixel, "spinel", function(pixel, pixel2){
                    let seed = globalCrystalSeeds[pixel2._c]
                    if (typeof seed == "undefined"){return false}
                    return globalCrystalSeeds[pixel2._c].getGrain(pixel) !== false
                })
                if (otherPixel){
                    pixel._c = otherPixel._c
                    changePixel(pixel, "spinel")
                    let newColor = weightedAverageColor(hexToRGB(crystalColor[0]),hexToRGB(crystalColor[1]), globalCrystalSeeds[pixel._c].getGrain(pixel))
                    pixel.color = hexToRGBColor(RGBToHex([newColor.r, newColor.g, newColor.b]))
                }
            }
        } else {
            for (let i of squareCoords){
                let x = pixel.x + i[0]
                let y = pixel.y + i[1]
                if (!isEmpty(x, y, true)){
                    let otherPixel = pixelMap[x][y]
                    let impurity = impurityAliases[otherPixel.element]
                    if (["chromium", "iron"].includes(impurity)){
                        pixel.impurities[impurity] = true
                        if (Math.random() < 0.002){
                            deletePixel(x, y)
                        }
                    }
                }
            }
        }
    }
}