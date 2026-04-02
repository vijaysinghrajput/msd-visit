#!/usr/bin/env node

/**
 * Remove Duplicates Script
 * 
 * This script removes duplicate products from Supabase tables
 * while keeping the most recent version of each product.
 */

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

async function removeDuplicateProducts() {
  console.log('🔍 Finding duplicate products...\n');
  
  // Get all products with their details
  const { data: allProducts, error } = await supabase
    .from('products')
    .select('*')
    .order('name', { ascending: true });
  
  if (error) {
    console.error('❌ Error fetching products:', error.message);
    return;
  }
  
  console.log(`📊 Total products found: ${allProducts.length}`);
  
  // Group products by name to find duplicates
  const productGroups = {};
  
  allProducts.forEach(product => {
    if (!productGroups[product.name]) {
      productGroups[product.name] = [];
    }
    productGroups[product.name].push(product);
  });
  
  // Find duplicates
  const duplicateGroups = Object.entries(productGroups).filter(([name, products]) => products.length > 1);
  
  console.log(`🔍 Found ${duplicateGroups.length} products with duplicates:`);
  
  let totalDuplicates = 0;
  let deletedCount = 0;
  
  for (const [productName, products] of duplicateGroups) {
    const duplicateCount = products.length - 1;
    totalDuplicates += duplicateCount;
    
    console.log(`\n📦 "${productName}" - ${products.length} copies found`);
    
    // Sort by created_at to keep the most recent one
    products.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    const keepProduct = products[0]; // Most recent
    const deleteProducts = products.slice(1); // All others
    
    console.log(`   ✅ Keeping: ID ${keepProduct.id} (created: ${keepProduct.created_at})`);
    
    // Delete the duplicates
    for (const productToDelete of deleteProducts) {
      try {
        const { error: deleteError } = await supabase
          .from('products')
          .delete()
          .eq('id', productToDelete.id);
        
        if (deleteError) {
          console.error(`   ❌ Error deleting ID ${productToDelete.id}:`, deleteError.message);
        } else {
          console.log(`   🗑️ Deleted: ID ${productToDelete.id} (created: ${productToDelete.created_at})`);
          deletedCount++;
        }
      } catch (err) {
        console.error(`   ❌ Error deleting product:`, err.message);
      }
    }
  }
  
  console.log(`\n📊 Duplicate Removal Summary:
  - Products with duplicates: ${duplicateGroups.length}
  - Total duplicate records: ${totalDuplicates}
  - Successfully deleted: ${deletedCount}
  - Failed to delete: ${totalDuplicates - deletedCount}`);
  
  // Get final count
  const { data: finalProducts } = await supabase
    .from('products')
    .select('id', { count: 'exact' });
  
  console.log(`\n📈 Final product count: ${finalProducts?.length || 0}`);
  
  // Verify no duplicates remain
  const { data: remainingDuplicates } = await supabase.rpc('check_duplicate_products', {});
  
  if (!remainingDuplicates || remainingDuplicates.length === 0) {
    console.log('✅ No duplicates remaining!');
  } else {
    console.log(`⚠️ ${remainingDuplicates.length} duplicates still remain`);
  }
}

async function removeDuplicateBrands() {
  console.log('\n🔍 Checking for duplicate brands...');
  
  const { data: brands } = await supabase
    .from('product_brands')
    .select('*')
    .order('name');
  
  const brandGroups = {};
  brands?.forEach(brand => {
    if (!brandGroups[brand.name]) {
      brandGroups[brand.name] = [];
    }
    brandGroups[brand.name].push(brand);
  });
  
  const duplicateBrands = Object.entries(brandGroups).filter(([name, brands]) => brands.length > 1);
  
  if (duplicateBrands.length === 0) {
    console.log('✅ No duplicate brands found');
    return;
  }
  
  console.log(`Found ${duplicateBrands.length} duplicate brands`);
  
  for (const [brandName, brandList] of duplicateBrands) {
    console.log(`\n🏷️ "${brandName}" - ${brandList.length} copies`);
    
    // Keep the first one, delete the rest
    brandList.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    const keepBrand = brandList[0];
    const deleteBrands = brandList.slice(1);
    
    for (const brandToDelete of deleteBrands) {
      const { error } = await supabase
        .from('product_brands')
        .delete()
        .eq('id', brandToDelete.id);
      
      if (error) {
        console.error(`   ❌ Error deleting brand:`, error.message);
      } else {
        console.log(`   🗑️ Deleted duplicate brand: ${brandToDelete.id}`);
      }
    }
  }
}

async function removeDuplicateCategories() {
  console.log('\n🔍 Checking for duplicate categories...');
  
  const { data: categories } = await supabase
    .from('product_categories')
    .select('*')
    .order('name');
  
  const categoryGroups = {};
  categories?.forEach(category => {
    if (!categoryGroups[category.name]) {
      categoryGroups[category.name] = [];
    }
    categoryGroups[category.name].push(category);
  });
  
  const duplicateCategories = Object.entries(categoryGroups).filter(([name, categories]) => categories.length > 1);
  
  if (duplicateCategories.length === 0) {
    console.log('✅ No duplicate categories found');
    return;
  }
  
  console.log(`Found ${duplicateCategories.length} duplicate categories`);
  
  for (const [categoryName, categoryList] of duplicateCategories) {
    console.log(`\n📂 "${categoryName}" - ${categoryList.length} copies`);
    
    // Keep the first one, delete the rest
    categoryList.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    const keepCategory = categoryList[0];
    const deleteCategories = categoryList.slice(1);
    
    for (const categoryToDelete of deleteCategories) {
      const { error } = await supabase
        .from('product_categories')
        .delete()
        .eq('id', categoryToDelete.id);
      
      if (error) {
        console.error(`   ❌ Error deleting category:`, error.message);
      } else {
        console.log(`   🗑️ Deleted duplicate category: ${categoryToDelete.id}`);
      }
    }
  }
}

async function cleanupDuplicates() {
  try {
    console.log('🧹 Starting Duplicate Cleanup Process...\n');
    
    // Remove duplicate products (main issue)
    await removeDuplicateProducts();
    
    // Remove duplicate brands
    await removeDuplicateBrands();
    
    // Remove duplicate categories
    await removeDuplicateCategories();
    
    console.log('\n🎉 Duplicate cleanup completed successfully!');
    
  } catch (error) {
    console.error('💥 Cleanup failed:', error.message);
    process.exit(1);
  }
}

// Run cleanup
if (require.main === module) {
  cleanupDuplicates();
}

module.exports = { cleanupDuplicates };
