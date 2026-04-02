#!/usr/bin/env node

/**
 * Complete Solar Data Migration Script
 * 
 * This script will:
 * 1. Clear existing data (optional)
 * 2. Add all brands and categories
 * 3. Add ALL products with warranty converted from years to months
 * 4. Add solar systems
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

// All products from the SQL file (lines 445-527)
const PRODUCTS_DATA = [
  [716, 'Non DCR Bifacial Panels 590W', null, null, '', 'piece', 14750.00, 25, 1, 186, 1],
  [717, 'Gamma + Solar Inverter (2kW / 24V)', null, null, '', 'piece', 19000.00, 5, 1, 187, 1],
  [718, 'Lithium Battery 12V', '', '', '', 'piece', 16000.00, 5, 1, 188, 1],
  [719, 'Structure + Wiring Kit — 2 kW off grid', '', '', '', 'set', 21100.00, 25, 1, 192, 1],
  [720, 'Structure + Wiring Kit — 2 kW off-grid', null, null, '', 'set', 17600.00, 5, 0, 192, 1],
  [721, 'Accessories (ACDB + DCDB Box & Earthing Kit) 2 kW off-grid', '', '', '', 'set', 12900.00, 5, 1, 209, 1],
  [722, 'Ongrid Inverter 2kw', null, null, '', 'piece', 44600.00, 10, 1, 187, 1],
  [723, '550wt DCR TOPCON PANEL', null, null, '.', 'piece', 21000.00, 25, 1, 186, 1],
  [724, 'Structure+Kit Ongrid 2kw ongrid/Hybrid', '', '', '', 'set', 17120.00, 25, 1, 192, 1],
  [725, 'Ongrid Inverter 3kw', '', '', '', 'piece', 31900.00, 10, 1, 187, 1],
  [726, 'Structure+Kit 3kw ongrid/Hybrid', '', '', '', 'piece', 25680.00, 25, 1, 192, 1],
  [727, 'Ongrid Inverter 4kw', '', '', '', 'piece', 39200.00, 10, 1, 187, 1],
  [728, 'Structure+Wire 4kw ongrid/Hybrid', '', '', '', 'set', 39200.00, 25, 1, 192, 1],
  [729, 'Ongrid Inverter 5kw', '', '', '', 'piece', 16500.00, 10, 1, 187, 1],
  [730, 'Structure+wire 5kw ongrid/Hybrid', '', '', '', 'set', 42800.00, 25, 1, 192, 1],
  [731, '6kw Ongrid Inverter', null, null, '', 'piece', 68800.00, 10, 1, 187, 1],
  [732, 'Structure+Wire 6kw ongrid/Hybrid', '', '', '', 'piece', 51360.00, 25, 1, 192, 1],
  [733, '7kw Ongrid Inverter', null, null, '', 'piece', 69100.00, 10, 1, 187, 1],
  [734, 'Structure+Wire Kit 7kw ongrid/Hybrid', '', '', '', 'set', 59920.00, 25, 1, 192, 1],
  [735, '8kw Ongrid Inverter', null, null, '', 'piece', 88400.00, 10, 1, 187, 1],
  [736, 'Structure+Wire Kit 8kw ongrid/Hybrid', '', '', '', 'set', 68480.00, 25, 1, 192, 1],
  [737, '10kw Ongrid inverter', null, null, '', 'piece', 80000.00, 10, 1, 187, 1],
  [738, 'Structure+wire kit 10kw ongrid/hybrid', '', '', '', 'piece', 85600.00, 25, 1, 192, 1],
  [739, '2kw/48V Sigma pro Hybrid Inverter', null, null, '', 'piece', 67600.00, 10, 1, 187, 1],
  [740, '2kw/48v Sigma Pro Hybrid Inverter', null, null, '', 'piece', 65600.00, 10, 1, 187, 1],
  [741, '3kw/24v Sigma Pro Hybrid Inverter', null, null, '', 'piece', 49900.00, 10, 1, 187, 1],
  [742, '3kw/24v Sigma Pro Hybrid Inverter', null, null, '', 'piece', 49900.00, 10, 1, 187, 1],
  [743, '3kw/48v Sigma Pro Hybrid Inverter', null, null, '', 'piece', 52900.00, 10, 1, 187, 1],
  [744, '4kw/48v Sigma Pro Hybrid Inverter', null, null, '', 'piece', 65160.00, 10, 1, 187, 1],
  [745, '5kw/48v Sigma Pro Hybrid Inverter', null, null, '', 'piece', 72500.00, 10, 1, 187, 1],
  [746, '6kw/96v Sigma Pro Hybrid Inverter', null, null, '', 'piece', 95556.00, 10, 1, 187, 1],
  [747, '7.5kw/96v Sigma Pro Inverter', null, null, '', 'piece', 95500.00, 10, 1, 187, 1],
  [748, '7.5kw/96v Sigma Pro Inverter', null, null, '', 'piece', 98000.00, 10, 1, 187, 1],
  [749, '10kw/120v Sigma Pro Inverter', null, null, '', 'piece', 120000.00, 10, 1, 187, 1],
  [750, 'Alpha Pro Inverter 2kw/24v', null, null, '', 'piece', 19000.00, 10, 1, 187, 1],
  [751, 'Alpha Pro Inverter 2kw/24v', null, null, '', 'piece', 19000.00, 10, 0, 187, 1],
  [752, 'Alpha Pro Inverter 3kw/48v', null, null, '', 'piece', 34100.00, 10, 1, 187, 1],
  [753, 'Structure+wire kit 3kw off grid', null, null, '', 'piece', 35400.00, 25, 1, 192, 1],
  [754, 'Structure+wire kit 3kw off grid', null, null, '', 'piece', 35400.00, 25, 0, 192, 1],
  [755, 'Alpha Pro Inverter 5kw/48v', null, null, '', 'piece', 20800.00, 10, 1, 187, 1],
  [756, 'Structure+wire kit 4kw off grid', null, null, '', 'piece', 47200.00, 25, 1, 192, 1],
  [757, 'Alpha Pro Inverter 5kw/48v', null, null, '', 'piece', 24500.00, 10, 1, 187, 1],
  [758, 'Structure+wire kit 5kw off grid', null, null, '', 'piece', 59000.00, 25, 1, 192, 1],
  [759, 'Alpha Pro Inverter 7.5kw/96v', null, null, '', 'piece', 52400.00, 10, 1, 187, 1],
  [760, 'Alpha Pro Inverter 7.5kw/96v', null, null, '', 'piece', 52400.00, 10, 1, 187, 1],
  [761, 'Structure+wire kit 6kw off grid', null, null, '', 'piece', 70800.00, 25, 1, 192, 1],
  [762, 'Structure+wire kit 7kw off grid', null, null, '', 'piece', 82600.00, 25, 1, 192, 1],
  [763, 'Structure+wire kit 7kw off grid', null, null, '', 'piece', 82600.00, 25, 1, 192, 1],
  [767, 'Alpha Pro Inverter 8kw/120v', null, null, '', 'piece', 78600.00, 10, 1, 187, 1],
  [779, 'Structure+wire kit 8kw off grid', '', '', '', 'piece', 94400.00, 25, 1, 192, 1],
  [780, 'Alpha Pro Inverter 10kw/120v', null, null, '', 'piece', 97800.00, 10, 1, 187, 1],
  [781, 'Structure+wire kit 10kw off grid', null, null, '', 'piece', 118000.00, 10, 1, 187, 1],
  [782, 'Alpha Pro Inverter 15kw/120v', null, null, '', 'piece', 155400.00, 10, 1, 187, 1],
  [783, 'Structure+wire kit 11kw off grid', null, null, '', 'piece', 129800.00, 25, 1, 187, 1],
  [784, 'Structure+wire kit 12kw off grid', null, null, '', 'piece', 141600.00, 25, 1, 192, 1],
  [785, 'Structure+wire kit 13kw off grid', null, null, '', 'piece', 153400.00, 25, 1, 187, 1],
  [786, 'Structure+wire kit 14kw off grid', null, null, '', 'piece', 165200.00, 25, 1, 192, 1],
  [787, 'Structure+wire kit 15kw off grid', null, null, '', 'piece', 177000.00, 25, 1, 192, 1],
  [788, 'Alpha Pro Inverter 15kw/120v', null, null, '', 'piece', 175600.00, 10, 1, 187, 1],
  [789, '590W Panel HP', '', '', '', 'piece', 10620.00, 25, 1, 186, 1],
  [790, '10 HP VFD INVERTER', null, null, '', 'piece', 30000.00, 10, 1, 187, 1],
  [791, '20 HP VFD INVERTER', null, null, '', 'piece', 52000.00, 10, 1, 187, 1],
  [792, '30 HP VFD INVERTER', null, null, '', 'piece', 72000.00, 10, 1, 187, 1],
  [793, '40 HP VFD INVERTER', null, null, '', 'piece', 95000.00, 10, 1, 187, 1],
  [794, 'DC Distribution Box', null, null, '', 'piece', 10000.00, 10, 1, 187, 1],
  [795, 'Structure+Wire Kit 5HP', null, null, '', 'piece', 75520.00, 25, 1, 192, 1],
  [796, 'Structure+Wire Kit 10HP', '', '', '', 'piece', 151040.00, 25, 1, 192, 1],
  [797, 'Structure+Wire Kit 15HP', '', '', '', 'piece', 265500.00, 25, 1, 192, 1],
  [798, 'Structure+Wire Kit 20HP', '', '', '', 'piece', 354000.00, 25, 1, 192, 1]
];

async function clearExistingData() {
  console.log('🗑️ Clearing existing data...');
  
  // Delete in correct order (foreign key dependencies)
  await supabase.from('solar_system_products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('solar_systems').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('product_categories').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('product_brands').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  
  console.log('✅ Existing data cleared');
}

async function insertBrands() {
  console.log('🏷️ Inserting brands...');
  
  const brands = [
    { name: 'UTL', description: 'UTL Solar: Panels, inverters, batteries, charge controllers, EPC solutions.', website: 'https://www.utlups.com/' },
    { name: 'Luminous', description: 'Luminous: Solar inverters, batteries, and power solutions.', website: 'https://www.luminousindia.com/' },
    { name: 'Waaree', description: 'Waaree Energies: Largest Indian manufacturer of PV modules.', website: 'https://www.waaree.com/' },
    { name: 'Vikram Solar', description: 'Vikram Solar: Tier-1 Indian solar panel manufacturer.', website: 'https://www.vikramsolar.com/' },
    { name: 'Tata Power Solar', description: 'Tata Power Solar: Panels, EPC, rooftop & utility solutions.', website: 'https://www.tatapowersolar.com/' }
  ];
  
  const brandMapping = {};
  
  for (const brand of brands) {
    const { data, error } = await supabase
      .from('product_brands')
      .insert(brand)
      .select()
      .single();
    
    if (error) {
      console.error(`❌ Error inserting brand ${brand.name}:`, error.message);
    } else {
      console.log(`✅ Inserted brand: ${brand.name}`);
      if (brand.name === 'UTL') brandMapping[1] = data.id;
    }
  }
  
  return brandMapping;
}

async function insertCategories() {
  console.log('📂 Inserting categories...');
  
  const categories = [
    { name: 'Solar Panels', description: 'Photovoltaic (PV) modules including monocrystalline, polycrystalline, bifacial, and thin-film panels.' },
    { name: 'Inverters', description: 'On-grid, off-grid, and hybrid inverters for converting DC to AC power.' },
    { name: 'Batteries & Storage', description: 'Energy storage solutions including lithium-ion, lead-acid, and advanced battery packs.' },
    { name: 'Cables & Wiring', description: 'Solar DC cables, AC cables, earthing wires, and connectors.' },
    { name: 'Spare Parts & Accessories', description: 'Gears, clamps, bearings, fasteners, and other spare parts.' }
  ];
  
  const categoryMapping = {};
  
  for (const category of categories) {
    const { data, error } = await supabase
      .from('product_categories')
      .insert(category)
      .select()
      .single();
    
    if (error) {
      console.error(`❌ Error inserting category ${category.name}:`, error.message);
    } else {
      console.log(`✅ Inserted category: ${category.name}`);
      // Map original IDs to new IDs
      if (category.name === 'Solar Panels') categoryMapping[186] = data.id;
      if (category.name === 'Inverters') categoryMapping[187] = data.id;
      if (category.name === 'Batteries & Storage') categoryMapping[188] = data.id;
      if (category.name === 'Cables & Wiring') categoryMapping[192] = data.id;
      if (category.name === 'Spare Parts & Accessories') categoryMapping[209] = data.id;
    }
  }
  
  return categoryMapping;
}

async function insertProducts(brandMapping, categoryMapping) {
  console.log('🛠️ Inserting products...');
  
  let insertedCount = 0;
  let skippedCount = 0;
  
  for (const productData of PRODUCTS_DATA) {
    try {
      const [
        originalId, name, category, brand, description, unit, 
        price, warrantyYears, isActive, categoryId, brandId
      ] = productData;
      
      // Skip inactive products
      if (!isActive) {
        skippedCount++;
        continue;
      }
      
      const product = {
        name: name,
        description: description || null,
        unit: unit || 'piece',
        price: price,
        warranty_period: warrantyYears * 12, // Convert years to months
        is_active: true,
        category_id: categoryMapping[categoryId] || null,
        brand_id: brandMapping[brandId] || null
      };
      
      const { data, error } = await supabase
        .from('products')
        .insert(product)
        .select()
        .single();
      
      if (error) {
        console.error(`❌ Error inserting product "${name}":`, error.message);
        skippedCount++;
      } else {
        insertedCount++;
        console.log(`✅ Inserted: ${name} (${unit}, ₹${price}, ${warrantyYears * 12} months warranty)`);
      }
      
    } catch (err) {
      console.error('❌ Error processing product:', err.message);
      skippedCount++;
    }
  }
  
  console.log(`\n📊 Products Summary:
  - Total products: ${PRODUCTS_DATA.length}
  - Successfully inserted: ${insertedCount}
  - Skipped: ${skippedCount}`);
}

async function migrate() {
  try {
    console.log('🚀 Starting Complete Solar Data Migration...\n');
    
    // Step 1: Clear existing data
    await clearExistingData();
    console.log('');
    
    // Step 2: Insert brands
    const brandMapping = await insertBrands();
    console.log('');
    
    // Step 3: Insert categories
    const categoryMapping = await insertCategories();
    console.log('');
    
    // Step 4: Insert all products
    await insertProducts(brandMapping, categoryMapping);
    console.log('');
    
    console.log('🎉 Migration completed successfully!');
    
    // Show final counts
    const { data: productCount } = await supabase.from('products').select('id', { count: 'exact' });
    const { data: brandCount } = await supabase.from('product_brands').select('id', { count: 'exact' });
    const { data: categoryCount } = await supabase.from('product_categories').select('id', { count: 'exact' });
    
    console.log(`\n📈 Final Database Counts:
  - Brands: ${brandCount?.length || 0}
  - Categories: ${categoryCount?.length || 0}
  - Products: ${productCount?.length || 0}`);
    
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
