// src/api/supabase.js
import { createClient } from '@supabase/supabase-js'

// Get these from your EXISTING Supabase project
// 1. Go to Settings → API
// 2. Copy "Project URL" and "Anon Public" key
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Missing VITE_SUPABASE_URL or VITE_SUPABASE_KEY in .env.local')
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

// For testing - you're logged in as "test-user-001"
export const getCurrentUserId = () => {
  return localStorage.getItem('pourUserId') || 'test-user-001'
}

// ============================================================================
// READ DATABASE (Original 678 Cocktails - READ ONLY)
// ============================================================================

export async function getDatabaseCocktails() {
  try {
    const { data, error } = await supabase
      .from('cocktails_database')
      .select('*, cocktail_flavours(score, flavour_tags(name))')
      .order('name')

    if (error) throw error

    // Flatten flavour tags into a simple array on each cocktail
    return (data || []).map(c => ({
      ...c,
      flavour_tag_names: (c.cocktail_flavours || []).map(cf => cf.flavour_tags?.name).filter(Boolean),
    }))
  } catch (error) {
    console.error('❌ Error fetching database:', error)
    return []
  }
}

export async function searchDatabaseCocktails(query) {
  try {
    const { data, error } = await supabase
      .from('cocktails_database')
      .select('*')
      .ilike('name', `%${query}%`)
      .order('name')
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error('❌ Error searching:', error)
    return []
  }
}

export async function getDatabaseBySpirit(spirit) {
  try {
    const { data, error } = await supabase
      .from('cocktails_database')
      .select('*')
      .eq('spirit', spirit)
      .order('name')
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error('❌ Error filtering:', error)
    return []
  }
}

// ============================================================================
// CUSTOM COCKTAILS (Full CRUD)
// ============================================================================

export async function getCustomCocktails() {
  const userId = getCurrentUserId()
  
  try {
    const { data, error } = await supabase
      .from('custom_cocktails')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  } catch (error) {
    console.error('❌ Error fetching custom:', error)
    return []
  }
}

export async function createCustomCocktail(cocktail) {
  const userId = getCurrentUserId()
  
  try {
    const { data, error } = await supabase
      .from('custom_cocktails')
      .insert([
        {
          ...cocktail,
          user_id: userId,
          source: 'custom'
        }
      ])
      .select()
    
    if (error) throw error
    console.log('✅ Cocktail created:', data[0]?.name)
    return data[0]
  } catch (error) {
    console.error('❌ Error creating:', error)
    throw error
  }
}

export async function createCopyOfDatabaseCocktail(databaseCocktail, newName) {
  const userId = getCurrentUserId()
  
  try {
    const { data, error } = await supabase
      .from('custom_cocktails')
      .insert([
        {
          user_id: userId,
          name: newName,
          spirit: databaseCocktail.spirit,
          category: databaseCocktail.category,
          glass: databaseCocktail.glass,
          abv: databaseCocktail.abv,
          ingredients: databaseCocktail.ingredients,
          instructions: databaseCocktail.instructions,
          origin: databaseCocktail.origin,
          history: databaseCocktail.history,
          notes: databaseCocktail.notes,
          appearance: databaseCocktail.appearance,
          flavor: databaseCocktail.flavor,
          source: 'custom'
        }
      ])
      .select()
    
    if (error) throw error
    console.log('✅ Variation created:', data[0]?.name)
    return data[0]
  } catch (error) {
    console.error('❌ Error creating variation:', error)
    throw error
  }
}

export async function updateCustomCocktail(id, updates) {
  try {
    const { data, error } = await supabase
      .from('custom_cocktails')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
    
    if (error) throw error
    console.log('✅ Cocktail updated:', data[0]?.name)
    return data[0]
  } catch (error) {
    console.error('❌ Error updating:', error)
    throw error
  }
}

export async function deleteCustomCocktail(id, name) {
  try {
    const { error } = await supabase
      .from('custom_cocktails')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    console.log('✅ Cocktail deleted:', name)
    return true
  } catch (error) {
    console.error('❌ Error deleting:', error)
    throw error
  }
}

// ============================================================================
// COMBINED QUERIES
// ============================================================================

export async function getAllCocktails() {
  const [database, custom] = await Promise.all([getDatabaseCocktails(), getCustomCocktails()])

  const dbWithFlag = database.map(c => ({ ...c, isDatabase: true }))
  const customWithFlag = custom.map(c => ({ ...c, isDatabase: false }))

  return [...customWithFlag, ...dbWithFlag]
}

export async function searchAllCocktails(query) {
  const database = await searchDatabaseCocktails(query)
  const custom = await getCustomCocktails()

  const dbFiltered = database.filter(c =>
    c.name.toLowerCase().includes(query.toLowerCase())
  )
  const customFiltered = custom.filter(c =>
    c.name.toLowerCase().includes(query.toLowerCase())
  )

  const dbWithFlag = dbFiltered.map(c => ({ ...c, isDatabase: true }))
  const customWithFlag = customFiltered.map(c => ({ ...c, isDatabase: false }))

  return [...customWithFlag, ...dbWithFlag]
}

// ============================================================================
// BRANDS (replaces spirits)
// ============================================================================

export async function getBrands() {
  try {
    const { data, error } = await supabase
      .from('brands')
      .select('*')
      .order('brand_name')

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('❌ Error fetching brands:', error)
    return []
  }
}

export async function getBrandsBySpirit(spirit_type) {
  try {
    const { data, error } = await supabase
      .from('brands')
      .select('*')
      .eq('spirit_type', spirit_type)
      .order('brand_name')

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('❌ Error filtering brands by spirit:', error)
    return []
  }
}