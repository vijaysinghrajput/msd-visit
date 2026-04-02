#!/usr/bin/env node

/**
 * Extract Products Script
 * 
 * This script specifically extracts all products from the SQL file
 * and inserts them into Supabase.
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

async function extractProducts() {
  console.log('🛠️ Extracting products from SQL file...');
  
  const sqlContent = fs.readFileSync('./u715885454_solar_qoutatio.sql', 'utf8');
  
  // Find the products section
  const productSectionStart = sqlContent.indexOf('INSERT INTO `products`');
  const productSectionEnd = sqlContent.indexOf(';', productSectionStart);
  
  if (productSectionStart === -1) {
    console.error('❌ Could not find products INSERT statement');
    return;
  }
  
  const productSection = sqlContent.substring(productSectionStart, productSectionEnd + 1);
  console.log('📝 Found products section, length:', productSection.length);
  
  // Extract individual product records
  const valueMatches = productSection.match(/\([^)]+\)/g);
  
  if (!valueMatches) {
    console.error('❌ Could not parse product values');
    return;
  }
  
  console.log(`📊 Found ${valueMatches.length} product records`);
  
  // Get brand and category mappings
  const { data: brands } = await supabase.from('product_brands').select('id, name');
  const { data: categories } = await supabase.from('product_categories').select('id, name');
  
  const brandMap = {};
  const categoryMap = {};
  
  brands?.forEach(brand => {
    // Create mapping for common brand names
    if (brand.name === 'UTL') brandMap[1] = brand.id;
    if (brand.name === 'Luminous') brandMap[2] = brand.id;
    // Add more mappings as needed
  });
  
  categories?.forEach(category => {
    if (category.name === 'Solar Panels') categoryMap[186] = category.id;
    if (category.name === 'Inverters') categoryMap[187] = category.id;
    if (category.name === 'Batteries & Storage') categoryMap[188] = category.id;
    if (category.name === 'Cables & Wiring') categoryMap[192] = category.id;
    if (category.name === 'Spare Parts & Accessories') categoryMap[209] = category.id;
    // Add more mappings as needed
  });
  
  let insertedCount = 0;
  let skippedCount = 0;
  
  for (const valueMatch of valueMatches) {
    try {
      // Remove parentheses and split by comma, handling quotes
      const valueStr = valueMatch.slice(1, -1);
      const values = [];
      let current = '';
      let inQuotes = false;
      let quoteChar = null;
      
      for (let i = 0; i < valueStr.length; i++) {
        const char = valueStr[i];
        
        if (!inQuotes && (char === "'" || char === '"')) {
          inQuotes = true;
          quoteChar = char;
        } else if (inQuotes && char === quoteChar) {
          inQuotes = false;
          quoteChar = null;
        } else if (!inQuotes && char === ',') {
          values.push(current.trim());
          current = '';
          continue;
        }
        
        current += char;
      }
      
      if (current.trim()) {
        values.push(current.trim());
      }
      
      // Clean up values
      const cleanValues = values.map(v => {
        v = v.trim();
        // Remove quotes
        if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) {
          v = v.slice(1, -1);
        }
        return v === 'NULL' ? null : v;
      });
      
      if (cleanValues.length < 13) {
        console.log(`⚠️ Skipping record with ${cleanValues.length} values`);
        skippedCount++;
        continue;
      }
      
      const productId = parseInt(cleanValues[0]);
      const productName = cleanValues[1];
      
      // Skip if not a valid product ID or name
      if (isNaN(productId) || !productName || productName === 'NULL') {
        console.log(`⚠️ Skipping invalid product: ID=${cleanValues[0]}, Name=${productName}`);
        skippedCount++;
        continue;
      }
      
      const product = {
        name: productName,
        description: cleanValues[4] || null,
        unit: cleanValues[5] || 'piece',
        price: cleanValues[6] ? parseFloat(cleanValues[6]) : null,
        warranty_period: cleanValues[7] ? parseInt(cleanValues[7]) : null,
        is_active: cleanValues[8] === '1',
        category_id: cleanValues[11] ? categoryMap[parseInt(cleanValues[11])] || null : null,
        brand_id: cleanValues[12] ? brandMap[parseInt(cleanValues[12])] || null : null
      };
      
      // Insert product
      const { data, error } = await supabase
        .from('products')
        .insert(product)
        .select()
        .single();
      
      if (error) {
        console.error(`❌ Error inserting product "${productName}":`, error.message);
      } else {
        insertedCount++;
        console.log(`✅ Inserted product: ${productName} (${product.unit}, ₹${product.price})`);
      }
      
    } catch (err) {
      console.error('❌ Error processing product record:', err.message);
      skippedCount++;
    }
  }
  
  console.log(`\n📊 Summary:
  - Total records found: ${valueMatches.length}
  - Successfully inserted: ${insertedCount}
  - Skipped: ${skippedCount}`);
}

// Run extraction
if (require.main === module) {
  extractProducts().catch(console.error);
}

module.exports = { extractProducts };
