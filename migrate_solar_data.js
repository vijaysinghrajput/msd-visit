#!/usr/bin/env node

/**
 * Solar Data Migration Script
 * 
 * This script extracts data from the u715885454_solar_qoutatio.sql file
 * and inserts it into the Supabase database following the correct schema.
 * 
 * Usage: node migrate_solar_data.js
 */

const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: './import.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in import.env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Read and parse the SQL file
function parseSQLFile(filePath) {
  console.log('📖 Reading SQL file...');
  const sqlContent = fs.readFileSync(filePath, 'utf8');
  
  const data = {
    brands: [],
    categories: [],
    products: [],
    solarPackages: []
  };

  // Helper function to parse CSV-like values with proper quote handling
  function parseCSVValues(str) {
    const values = [];
    let current = '';
    let inQuotes = false;
    let quoteChar = null;
    
    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      
      if (!inQuotes && (char === "'" || char === '"')) {
        inQuotes = true;
        quoteChar = char;
      } else if (inQuotes && char === quoteChar) {
        // Check if it's an escaped quote
        if (i + 1 < str.length && str[i + 1] === quoteChar) {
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
    
    if (current.trim()) {
      values.push(current.trim());
    }
    
    return values.map(v => {
      // Remove outer quotes and handle NULL
      v = v.replace(/^['"]|['"]$/g, '');
      return v === 'NULL' ? null : v;
    });
  }

  // Extract brands
  const brandMatches = sqlContent.match(/INSERT INTO `product_brands`[^;]+;/gs);
  if (brandMatches) {
    const brandInsert = brandMatches[0];
    const brandValues = brandInsert.match(/\(([^)]+)\)/g);
    if (brandValues) {
      brandValues.forEach(valueStr => {
        const values = valueStr.slice(1, -1).split(',').map(v => v.trim().replace(/^'|'$/g, ''));
        if (values.length >= 7) {
          data.brands.push({
            original_id: parseInt(values[0]),
            name: values[1],
            description: values[2] === 'NULL' ? null : values[2],
            website: values[3] === 'NULL' ? null : values[3],
            is_active: values[4] === '1'
          });
        }
      });
    }
  }

  // Extract categories
  const categoryMatches = sqlContent.match(/INSERT INTO `product_categories`[^;]+;/gs);
  if (categoryMatches) {
    const categoryInsert = categoryMatches[0];
    const categoryValues = categoryInsert.match(/\(([^)]+)\)/g);
    if (categoryValues) {
      categoryValues.forEach(valueStr => {
        const values = valueStr.slice(1, -1).split(',').map(v => v.trim().replace(/^'|'$/g, ''));
        if (values.length >= 6) {
          data.categories.push({
            original_id: parseInt(values[0]),
            name: values[1],
            description: values[2] === 'NULL' ? null : values[2],
            is_active: values[3] === '1'
          });
        }
      });
    }
  }

  // Extract products
  const productMatches = sqlContent.match(/INSERT INTO `products`[^;]+;/gs);
  if (productMatches) {
    const productInsert = productMatches[0];
    const productValues = productInsert.match(/\(([^)]+)\)/g);
    if (productValues) {
      productValues.forEach((valueStr, index) => {
        const values = parseCSVValues(valueStr.slice(1, -1));
        
        // Skip if not enough values or if it's a header row
        if (values.length < 13 || isNaN(parseInt(values[0]))) return;
        
        const product = {
          original_id: parseInt(values[0]),
          name: values[1],
          description: values[4] === null || values[4] === '' ? null : values[4],
          unit: values[5],
          price: values[6] ? parseFloat(values[6]) : null,
          warranty_period: values[7] ? parseInt(values[7]) : null,
          is_active: values[8] === '1',
          category_id: values[11] ? parseInt(values[11]) : null,
          brand_id: values[12] ? parseInt(values[12]) : null
        };
        
        // Only add valid products
        if (product.name && product.name !== 'NULL' && product.original_id) {
          data.products.push(product);
        }
      });
    }
  }

  // Extract solar packages
  const packageMatches = sqlContent.match(/INSERT INTO `solar_packages`[^;]+;/gs);
  if (packageMatches) {
    const packageInsert = packageMatches[0];
    const packageValues = packageInsert.match(/\(([^)]+)\)/g);
    if (packageValues) {
      packageValues.forEach(valueStr => {
        const values = valueStr.slice(1, -1).split(',').map(v => v.trim().replace(/^'|'$/g, ''));
        if (values.length >= 19) {
          data.solarPackages.push({
            original_id: parseInt(values[0]),
            system_type_id: values[1] === 'NULL' ? null : parseInt(values[1]),
            sector_id: values[2] === 'NULL' ? null : parseInt(values[2]),
            name: values[3],
            description: values[4] === 'NULL' || values[4] === '' ? null : values[4],
            capacity_kw: values[5] === 'NULL' ? null : parseFloat(values[5]),
            panel_count: values[6] === 'NULL' ? null : parseInt(values[6]),
            panel_wattage: values[7] === 'NULL' ? null : parseInt(values[7]),
            panel_type: values[8] === 'NULL' ? null : values[8],
            hp_system: values[9] === 'NULL' ? null : parseFloat(values[9]),
            inverter_type: values[10] === 'NULL' || values[10] === '' ? null : values[10],
            battery_capacity_kwh: values[11] === 'NULL' ? null : parseFloat(values[11]),
            base_price: parseFloat(values[12]),
            installation_cost: parseFloat(values[13]),
            other_costs: parseFloat(values[14]),
            warranty_years: parseInt(values[15]),
            is_active: values[16] === '1'
          });
        }
      });
    }
  }

  console.log(`📊 Parsed data:
  - Brands: ${data.brands.length}
  - Categories: ${data.categories.length}
  - Products: ${data.products.length}
  - Solar Packages: ${data.solarPackages.length}`);

  return data;
}

// Insert brands and return mapping
async function insertBrands(brands) {
  console.log('🏷️ Inserting brands...');
  const brandMapping = {};
  
  for (const brand of brands) {
    try {
      const { data, error } = await supabase
        .from('product_brands')
        .insert({
          name: brand.name,
          description: brand.description,
          website: brand.website,
          is_active: brand.is_active
        })
        .select()
        .single();

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          console.log(`⚠️ Brand "${brand.name}" already exists, skipping...`);
          // Get existing brand
          const { data: existing } = await supabase
            .from('product_brands')
            .select('id')
            .eq('name', brand.name)
            .single();
          if (existing) {
            brandMapping[brand.original_id] = existing.id;
          }
        } else {
          throw error;
        }
      } else {
        brandMapping[brand.original_id] = data.id;
        console.log(`✅ Inserted brand: ${brand.name}`);
      }
    } catch (err) {
      console.error(`❌ Error inserting brand ${brand.name}:`, err.message);
    }
  }
  
  return brandMapping;
}

// Insert categories and return mapping
async function insertCategories(categories) {
  console.log('📂 Inserting categories...');
  const categoryMapping = {};
  
  for (const category of categories) {
    try {
      const { data, error } = await supabase
        .from('product_categories')
        .insert({
          name: category.name,
          description: category.description,
          is_active: category.is_active
        })
        .select()
        .single();

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          console.log(`⚠️ Category "${category.name}" already exists, skipping...`);
          // Get existing category
          const { data: existing } = await supabase
            .from('product_categories')
            .select('id')
            .eq('name', category.name)
            .single();
          if (existing) {
            categoryMapping[category.original_id] = existing.id;
          }
        } else {
          throw error;
        }
      } else {
        categoryMapping[category.original_id] = data.id;
        console.log(`✅ Inserted category: ${category.name}`);
      }
    } catch (err) {
      console.error(`❌ Error inserting category ${category.name}:`, err.message);
    }
  }
  
  return categoryMapping;
}

// Insert products
async function insertProducts(products, brandMapping, categoryMapping) {
  console.log('🛠️ Inserting products...');
  let insertedCount = 0;
  
  for (const product of products) {
    try {
      const productData = {
        name: product.name,
        description: product.description,
        unit: product.unit,
        price: product.price,
        warranty_period: product.warranty_period,
        is_active: product.is_active,
        brand_id: product.brand_id ? brandMapping[product.brand_id] : null,
        category_id: product.category_id ? categoryMapping[product.category_id] : null
      };

      const { data, error } = await supabase
        .from('products')
        .insert(productData)
        .select()
        .single();

      if (error) {
        console.error(`❌ Error inserting product ${product.name}:`, error.message);
      } else {
        insertedCount++;
        console.log(`✅ Inserted product: ${product.name}`);
      }
    } catch (err) {
      console.error(`❌ Error inserting product ${product.name}:`, err.message);
    }
  }
  
  console.log(`📊 Inserted ${insertedCount} products out of ${products.length}`);
}

// Insert solar systems (converted from solar packages)
async function insertSolarSystems(solarPackages, brandMapping) {
  console.log('☀️ Inserting solar systems...');
  let insertedCount = 0;
  
  // Get default brand (UTL - first brand)
  const defaultBrandId = brandMapping[1]; // UTL brand
  
  for (const pkg of solarPackages) {
    try {
      // Determine system type
      let systemType = 'on_grid';
      let applicationType = 'residential';
      
      if (pkg.name.toLowerCase().includes('hybrid')) {
        systemType = 'hybrid';
      } else if (pkg.name.toLowerCase().includes('off-grid') || pkg.name.toLowerCase().includes('off grid')) {
        systemType = 'off_grid';
      }
      
      if (pkg.name.toLowerCase().includes('commercial')) {
        applicationType = 'commercial';
      } else if (pkg.name.toLowerCase().includes('industrial')) {
        applicationType = 'industrial';
      }

      // Create components array
      const components = [];
      
      if (pkg.panel_count && pkg.panel_wattage) {
        components.push({
          type: 'solar_panel',
          name: `${pkg.panel_wattage}W ${pkg.panel_type || 'Solar'} Panel`,
          quantity: pkg.panel_count,
          specifications: {
            wattage: pkg.panel_wattage,
            type: pkg.panel_type,
            efficiency: null
          }
        });
      }
      
      if (pkg.inverter_type) {
        components.push({
          type: 'inverter',
          name: pkg.inverter_type,
          quantity: 1,
          specifications: {
            capacity_kw: pkg.capacity_kw,
            type: systemType
          }
        });
      }
      
      if (pkg.battery_capacity_kwh && pkg.battery_capacity_kwh > 0) {
        components.push({
          type: 'battery',
          name: `${pkg.battery_capacity_kwh}kWh Battery Storage`,
          quantity: 1,
          specifications: {
            capacity_kwh: pkg.battery_capacity_kwh,
            type: 'lithium_ion'
          }
        });
      }

      const systemData = {
        name: pkg.name,
        description: pkg.description,
        system_type: systemType,
        application_type: applicationType,
        capacity_kw: pkg.capacity_kw,
        components: components,
        total_price: pkg.base_price + pkg.installation_cost + pkg.other_costs,
        installation_cost: pkg.installation_cost,
        warranty_period: pkg.warranty_years,
        specifications: {
          panel_count: pkg.panel_count,
          panel_wattage: pkg.panel_wattage,
          panel_type: pkg.panel_type,
          hp_system: pkg.hp_system,
          inverter_type: pkg.inverter_type,
          battery_capacity_kwh: pkg.battery_capacity_kwh,
          base_price: pkg.base_price,
          other_costs: pkg.other_costs
        },
        is_active: pkg.is_active,
        brand_id: defaultBrandId,
        subtotal_price: pkg.base_price,
        additional_costs: pkg.other_costs,
        installation_cost_per_kw: pkg.capacity_kw > 0 ? (pkg.installation_cost / pkg.capacity_kw) : 2000
      };

      const { data, error } = await supabase
        .from('solar_systems')
        .insert(systemData)
        .select()
        .single();

      if (error) {
        console.error(`❌ Error inserting solar system ${pkg.name}:`, error.message);
      } else {
        insertedCount++;
        console.log(`✅ Inserted solar system: ${pkg.name}`);
      }
    } catch (err) {
      console.error(`❌ Error inserting solar system ${pkg.name}:`, err.message);
    }
  }
  
  console.log(`📊 Inserted ${insertedCount} solar systems out of ${solarPackages.length}`);
}

// Main migration function
async function migrate() {
  try {
    console.log('🚀 Starting Solar Data Migration...\n');
    
    // Parse SQL file
    const data = parseSQLFile('./u715885454_solar_qoutatio.sql');
    
    // Insert brands first (needed for foreign keys)
    const brandMapping = await insertBrands(data.brands);
    console.log('');
    
    // Insert categories
    const categoryMapping = await insertCategories(data.categories);
    console.log('');
    
    // Insert products
    await insertProducts(data.products, brandMapping, categoryMapping);
    console.log('');
    
    // Insert solar systems
    await insertSolarSystems(data.solarPackages, brandMapping);
    console.log('');
    
    console.log('🎉 Migration completed successfully!');
    
  } catch (error) {
    console.error('💥 Migration failed:', error.message);
    process.exit(1);
  }
}

// Run migration
if (require.main === module) {
  migrate();
}

module.exports = { migrate };
