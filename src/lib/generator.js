// src/lib/generator.js
// Auto-generates Appearance and Flavor data from cocktail inputs

export function generateAppearance(name, ingredients) {
  const lower = (name + ' ' + ingredients).toLowerCase()
  
  // DEFAULT COLOR
  let colors = '#D4AF37' // Golden Amber
  
  // COLOR LOGIC
  if (lower.includes('mojito')) colors = '#8B7355'                      // Grey-Brown
  else if (lower.includes('colada') || lower.includes('pina')) colors = '#F5DEB3'   // Pale Cream
  else if (lower.includes('daiquiri') || lower.includes('sour')) colors = '#F5E8C1' // Pale Lemon
  else if (lower.includes('margarita')) colors = '#D4AF37'              // Golden
  else if (lower.includes('negroni')) colors = '#B8860B'                // Deep Amber
  else if (lower.includes('manhattan')) colors = '#B8860B'              // Deep Amber
  else if (lower.includes('martini')) colors = '#E8DCC8'                // Pale Golden
  else if (lower.includes('cosmopolitan')) colors = '#C41E3A'           // Cranberry
  else if (lower.includes('blue') || lower.includes('curacao')) colors = '#0047AB' // Electric Blue
  else if (lower.includes('whiskey') || lower.includes('bourbon')) colors = '#B8860B' // Amber
  
  // PARTICULATES
  let particulates = 'No'
  if (lower.includes('mojito') && lower.includes('muddle')) 
    particulates = 'Yes - Muddled Mint'
  else if (lower.includes('caipirinha'))
    particulates = 'Yes - Muddled Lime'
  else if (lower.includes('smash'))
    particulates = 'Yes - Muddled Fruit'
  
  // CARBONATION
  let carbonation = 'No'
  if (lower.includes('fizz') || lower.includes('collins')) carbonation = 'Yes - Heavy Fizz'
  else if (lower.includes('spritz')) carbonation = 'Yes - Heavy Bubbles'
  else if (lower.includes('tonic') || lower.includes('soda')) carbonation = 'Yes - Light Fizz'
  else if (lower.includes('prosecco') || lower.includes('champagne')) carbonation = 'Yes - Light Fizz'
  
  // FOAM
  let foam = 'No'
  if (lower.includes('fizz')) {
    foam = lower.includes('ramos') ? 'Yes - Dense Egg White' : 'Yes - Light Foam'
  } else if (lower.includes('egg white')) {
    foam = 'Yes - Egg White Foam'
  } else if (lower.includes('colada') || lower.includes('frozen')) {
    foam = 'Yes - Whipped Cream'
  } else if (lower.includes('coffee') || lower.includes('hot')) {
    foam = 'Yes - Whipped Cream'
  }
  
  // TOPPED WITH
  let topped_with = 'No'
  if (lower.includes('absinthe rinse')) {
    topped_with = 'Yes - Absinthe Rinse'
  } else if (lower.includes('float') && lower.includes('cognac')) {
    topped_with = 'Yes - Floated Cognac'
  } else if (lower.includes('float') && lower.includes('rum')) {
    topped_with = 'Yes - Floated Rum'
  }
  
  return {
    colors,
    particulates,
    carbonation,
    foam,
    topped_with
  }
}

export function generateFlavor(name, ingredients, volumeMl) {
  const lower = (name + ' ' + ingredients).toLowerCase()
  const vol = parseFloat(volumeMl) || 90
  
  // VOLUME MULTIPLIER (concentration factor)
  let multiplier = 0.6
  if (vol <= 60) multiplier = 1.0      // Shots: full intensity
  else if (vol <= 90) multiplier = 0.9 // Served up: concentrated
  else if (vol <= 150) multiplier = 0.75 // Sours: moderate
  else if (vol <= 240) multiplier = 0.6  // Standard: diluted
  else multiplier = 0.5                 // Tiki: very diluted
  
  let bitter = 0, sweet = 0, sour = 0, citrus = 0, fruity = 0
  let herbal = 0, spicy = 0, creamy = 0, strong = 0
  
  // SPIRITS
  if (lower.includes('whiskey') || lower.includes('bourbon') || lower.includes('rye')) {
    strong += 80
    bitter += 30
  } else if (lower.includes('gin')) {
    strong += 75
    herbal += 40
    bitter += 20
  } else if (lower.includes('rum')) {
    strong += 75
    if (lower.includes('dark')) {
      sweet += 25
      bitter += 15
    } else {
      sweet += 15
    }
  } else if (lower.includes('tequila') || lower.includes('mezcal')) {
    strong += 80
    bitter += 15
  } else if (lower.includes('brandy') || lower.includes('cognac')) {
    strong += 85
    bitter += 20
  } else if (lower.includes('vodka')) {
    strong += 70
  } else if (lower.includes('absinthe')) {
    strong += 90
    herbal += 70
    bitter += 40
  }
  
  // JUICES & CITRUS
  if (lower.includes('lime juice')) {
    sour += 70
    citrus += 75
  }
  if (lower.includes('lemon juice')) {
    sour += 70
    citrus += 75
  }
  if (lower.includes('grapefruit')) {
    citrus += 60
    sour += 50
    bitter += 15
  }
  if (lower.includes('orange juice')) {
    fruity += 50
    citrus += 50
    sweet += 20
  }
  
  // SWEETENERS
  if (lower.includes('simple syrup') || lower.includes('syrup')) sweet += 40
  if (lower.includes('sugar')) sweet += 35
  if (lower.includes('honey')) sweet += 50
  if (lower.includes('coconut') || lower.includes('pina')) {
    sweet += 60
    creamy += 40
  }
  
  // CREAM & EGG
  if (lower.includes('cream')) {
    creamy += 60
    sweet += 15
  }
  if (lower.includes('egg white')) creamy += 50
  
  // FRUIT
  if (lower.includes('pineapple')) {
    fruity += 70
    sweet += 30
  }
  if (lower.includes('cranberry')) {
    fruity += 60
    sour += 40
  }
  if (lower.includes('passion fruit')) {
    fruity += 75
    sweet += 25
  }
  
  // BITTER & HERBAL
  if (lower.includes('amaro')) {
    bitter += 60
    herbal += 40
  }
  if (lower.includes('fernet')) {
    bitter += 70
    herbal += 50
  }
  if (lower.includes('campari')) {
    bitter += 50
    sweet += 20
  }
  if (lower.includes('angostura') || lower.includes('bitters')) bitter += 30
  if (lower.includes('vermouth')) {
    bitter += 40
    herbal += 30
    if (lower.includes('sweet')) sweet += 25
  }
  if (lower.includes('chartreuse')) {
    herbal += 80
    sweet += 30
  }
  if (lower.includes('mint')) herbal += 60
  
  // SPICY
  if (lower.includes('ginger')) spicy += 60
  if (lower.includes('chili') || lower.includes('jalapeno')) spicy += 80
  if (lower.includes('cinnamon')) spicy += 70
  
  // APPLY MULTIPLIER & CAP AT 100
  bitter = Math.min(Math.round(bitter * multiplier), 100)
  sweet = Math.min(Math.round(sweet * multiplier), 100)
  sour = Math.min(Math.round(sour * multiplier), 100)
  citrus = Math.min(Math.round(citrus * multiplier), 100)
  fruity = Math.min(Math.round(fruity * multiplier), 100)
  herbal = Math.min(Math.round(herbal * multiplier), 100)
  spicy = Math.min(Math.round(spicy * multiplier), 100)
  creamy = Math.min(Math.round(creamy * multiplier), 100)
  strong = Math.min(Math.round(strong * multiplier), 100)
  
  return {
    bitter, sweet, sour, citrus, fruity,
    herbal, spicy, creamy, strong
  }
}

export function calculateVolume(ingredients) {
  if (!ingredients) return 0
  
  let total = 0
  const lines = ingredients.split('\n')
  
  lines.forEach(line => {
    const match = line.match(/^(\d+(?:\.\d+)?)\s*(?:ml|oz)?/i)
    if (match) {
      let amount = parseFloat(match[1])
      if (line.includes('oz')) amount *= 30 // Convert oz to ml
      total += amount
    }
  })
  
  return Math.round(total * 10) / 10
}

export function calculateABV(ingredients) {
  if (!ingredients) return 0
  
  const alcoholContent = {
    'rum': 40, 'whiskey': 40, 'bourbon': 40, 'rye': 40,
    'gin': 40, 'tequila': 40, 'vodka': 40, 'brandy': 40,
    'cognac': 40, 'absinthe': 68, 'vermouth': 18, 'curacao': 40,
    'orgeat': 0, 'syrup': 0, 'juice': 0, 'bitters': 45,
    'liqueur': 20, 'cream': 0, 'milk': 0, 'soda': 0, 'water': 0
  }
  
  let totalVolume = 0
  let totalAlcohol = 0
  
  const lines = ingredients.split('\n')
  lines.forEach(line => {
    const match = line.match(/^(\d+(?:\.\d+)?)\s*(?:ml|oz)?/i)
    if (match) {
      let amount = parseFloat(match[1])
      if (line.includes('oz')) amount *= 30
      totalVolume += amount
      
      let abvPercent = 0
      const lowerLine = line.toLowerCase()
      for (let [ingredient, abv] of Object.entries(alcoholContent)) {
        if (lowerLine.includes(ingredient)) {
          abvPercent = abv
          break
        }
      }
      totalAlcohol += (amount * abvPercent) / 100
    }
  })
  
  if (totalVolume === 0) return 0
  return Math.round((totalAlcohol / totalVolume) * 100)
}