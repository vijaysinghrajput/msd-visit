#!/usr/bin/env node

/**
 * Insert ALL 83 Products Script
 * 
 * This script extracts all 83 products from the SQL file
 * and inserts them into Supabase with proper warranty conversion.
 */

const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: './import.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

function parseProductLine(line) {
  // Remove the opening and closing parentheses
  const content = line.slice(1, -1);
  
  // Split by comma, but handle quoted strings properly
  const values = [];
  let current = '';
  let inQuotes = false;
  let quoteChar = null;
  
  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    
    if (!inQuotes && (char === "'" || char === '"')) {
      inQuotes = true;
      quoteChar = char;
    } else if (inQuotes && char === quoteChar) {
      // Check for escaped quotes
      if (i + 1 < content.length && content[i + 1] === quoteChar) {
        current += char;
        i++; // Skip the next quote
      } else {
        inQuotes = false;
        quoteChar = null;
      }
    } else if (!inQuotes && char === ',') {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  // Add the last value
  if (current.trim()) {
    values.push(current.trim());
  }
  
  // Clean up values
  return values.map(v => {
    v = v.trim();
    // Remove quotes
    if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) {
      v = v.slice(1, -1);
    }
    // Handle NULL values
    if (v === 'NULL') {
      return null;
    }
    return v;
  });
}

async function insertAll83Products() {
  console.log('🛠️ Processing ALL 83 Products...\n');
  
  // Read the extracted products
  const productsContent = fs.readFileSync('./all_products.txt', 'utf8');
  const productLines = productsContent.trim().split('\n');
  
  console.log(`📊 Found ${productLines.length} product lines`);
  
  // Get brand and category mappings
  const { data: brands } = await supabase.from('product_brands').select('id, name');
  const { data: categories } = await supabase.from('product_categories').select('id, name');
  
  const brandMap = {};
  const categoryMap = {};
  
  // Create mappings
  brands?.forEach(brand => {
    if (brand.name === 'UTL') brandMap[1] = brand.id;
    if (brand.name === 'Luminous') brandMap[2] = brand.id;
    if (brand.name === 'Waaree') brandMap[3] = brand.id;
    if (brand.name === 'Vikram Solar') brandMap[4] = brand.id;
    if (brand.name === 'Tata Power Solar') brandMap[5] = brand.id;
  });
  
  categories?.forEach(category => {
    if (category.name === 'Solar Panels') categoryMap[186] = category.id;
    if (category.name === 'Inverters') categoryMap[187] = category.id;
    if (category.name === 'Batteries & Storage') categoryMap[188] = category.id;
    if (category.name === 'Cables & Wiring') categoryMap[192] = category.id;
    if (category.name === 'Spare Parts & Accessories') categoryMap[209] = category.id;
  });
  
  let insertedCount = 0;
  let skippedCount = 0;
  let errorCount = 0;
  
  console.log('\n🔄 Processing products...\n');
  
  for (let i = 0; i < productLines.length; i++) {
    const line = productLines[i].trim();
    if (!line) continue;
    
    try {
      const values = parseProductLine(line);
      
      if (values.length < 13) {
        console.log(`⚠️ Line ${i + 1}: Not enough values (${values.length})`);
        skippedCount++;
        continue;
      }
      
      const [
        originalId, name, category, brand, description, unit, 
        price, warrantyYears, isActive, createdAt, updatedAt, categoryId, brandId
      ] = values;
      
      // Skip if not active
      if (isActive === '0') {
        console.log(`⏭️ Skipping inactive product: ${name}`);
        skippedCount++;
        continue;
      }
      
      // Skip if no name
      if (!name || name === 'NULL') {
        console.log(`⏭️ Skipping product with no name: ${originalId}`);
        skippedCount++;
        continue;
      }
      
      const product = {
        name: name,
        description: description && description !== '' ? description : null,
        unit: unit || 'piece',
        price: price ? parseFloat(price) : null,
        warranty_period: warrantyYears ? parseInt(warrantyYears) * 12 : null, // Convert years to months
        is_active: true,
        category_id: categoryId ? categoryMap[parseInt(categoryId)] || null : null,
        brand_id: brandId ? brandMap[parseInt(brandId)] || null : null
      };
      
      // Insert product
      const { data, error } = await supabase
        .from('products')
        .insert(product)
        .select()
        .single();
      
      if (error) {
        console.error(`❌ Error inserting "${name}": ${error.message}`);
        errorCount++;
      } else {
        insertedCount++;
        const warrantyText = product.warranty_period ? `${product.warranty_period} months` : 'No warranty';
        console.log(`✅ ${insertedCount.toString().padStart(2, '0')}. ${name} (${unit}, ₹${price}, ${warrantyText})`);
      }
      
    } catch (err) {
      console.error(`❌ Error processing line ${i + 1}: ${err.message}`);
      errorCount++;
    }
  }
  
  console.log(`\n📊 Final Summary:
  - Total lines processed: ${productLines.length}
  - Successfully inserted: ${insertedCount}
  - Skipped (inactive/invalid): ${skippedCount}
  - Errors: ${errorCount}
  - Expected: 83 products`);
  
  if (insertedCount < 83) {
    console.log(`\n⚠️ Missing ${83 - insertedCount} products. Let me check what's missing...`);
  } else {
    console.log('\n🎉 All 83 products successfully processed!');
  }
  
  // Show final database count
  const { data: finalCount } = await supabase
    .from('products')
    .select('id', { count: 'exact' });
  
  console.log(`\n📈 Total products in database: ${finalCount?.length || 0}`);
}

// Run the script
if (require.main === module) {
  insertAll83Products().catch(console.error);
}

module.exports = { insertAll83Products };
