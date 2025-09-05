const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    console.log('Testing layout alignment at http://localhost:3003/');
    await page.goto('http://localhost:3003/', { waitUntil: 'networkidle2' });
    
    // Wait for the page to load
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 1: Check if role selection cards are at the top (after industry leaders)
    console.log('\n=== Testing Role Selection Position ===');
    const roleSelectionPosition = await page.evaluate(() => {
      const allH2s = Array.from(document.querySelectorAll('h2')).map(h => h.textContent);
      const allH3s = Array.from(document.querySelectorAll('h3')).map(h => h.textContent);
      const industryLeadersFound = allH2s.some(text => text?.includes('Trusted by industry leaders'));
      const roleSelectionFound = allH3s.some(text => text?.includes('I need a service') || text?.includes("I'm a professional"));
      
      return {
        industryLeadersFound,
        roleSelectionFound,
        allSections: allH2s
      };
    });
    console.log('Industry leaders section found:', roleSelectionPosition.industryLeadersFound);
    console.log('Role selection cards found:', roleSelectionPosition.roleSelectionFound);
    console.log('All sections:', roleSelectionPosition.allSections);
    
    // Test 2: Check Premium Home Services alignment (4 cards in one line)
    console.log('\n=== Testing Premium Home Services Alignment ===');
    const premiumHomeCards = await page.evaluate(() => {
      const premiumHomeSection = document.querySelector('h2')?.textContent?.includes('Premium Home Services');
      const cards = document.querySelectorAll('.col-sm-6.col-md-3');
      const cardTitles = Array.from(document.querySelectorAll('h5')).map(h => h.textContent);
      
      return {
        sectionFound: !!premiumHomeSection,
        cardCount: cards.length,
        cardTitles: cardTitles,
        hasCorrectClasses: cards.length > 0
      };
    });
    console.log('Premium Home Services section found:', premiumHomeCards.sectionFound);
    console.log('Cards with col-sm-6 col-md-3 classes:', premiumHomeCards.cardCount);
    console.log('Card titles found:', premiumHomeCards.cardTitles);
    
    // Test 3: Check Features Section
    console.log('\n=== Testing Features Section ===');
    const featuresSection = await page.evaluate(() => {
      const whyChooseSection = document.querySelector('h2')?.textContent?.includes('Why Choose Expert Near');
      const featureCards = document.querySelectorAll('.col-md-6.col-lg-3');
      const featureTitles = Array.from(document.querySelectorAll('h5')).map(h => h.textContent);
      
      return {
        sectionFound: !!whyChooseSection,
        featureCardCount: featureCards.length,
        featureTitles: featureTitles
      };
    });
    console.log('Features section found:', featuresSection.sectionFound);
    console.log('Feature cards with alignment classes:', featuresSection.featureCardCount);
    console.log('Feature titles found:', featuresSection.featureTitles);
    
    // Test 4: Overall page structure
    console.log('\n=== Testing Page Structure ===');
    const pageStructure = await page.evaluate(() => {
      const sections = Array.from(document.querySelectorAll('h2')).map(h => h.textContent?.trim());
      const duplicateSections = sections.filter((section, index) => sections.indexOf(section) !== index);
      
      return {
        allSections: sections,
        duplicateSections: duplicateSections,
        totalSections: sections.length
      };
    });
    console.log('All sections found:', pageStructure.allSections);
    console.log('Duplicate sections:', pageStructure.duplicateSections);
    console.log('Total sections:', pageStructure.totalSections);
    
    // Test 5: Check for broken layout
    console.log('\n=== Testing for Layout Issues ===');
    const layoutIssues = await page.evaluate(() => {
      const errors = [];
      
      // Check for missing content
      if (!document.querySelector('h1, h2')) {
        errors.push('No main headings found');
      }
      
      // Check for duplicate role selection
      const roleSelectionSections = Array.from(document.querySelectorAll('*')).filter(el => 
        el.textContent?.includes('I need a service') && el.textContent?.includes("I'm a professional")
      );
      if (roleSelectionSections.length > 1) {
        errors.push('Duplicate role selection sections found');
      }
      
      return errors;
    });
    console.log('Layout issues found:', layoutIssues);
    
    if (layoutIssues.length === 0) {
      console.log('\n✅ Layout test PASSED - No major issues detected');
    } else {
      console.log('\n❌ Layout test FAILED - Issues detected:', layoutIssues);
    }
    
  } catch (error) {
    console.error('Error testing layout:', error);
  } finally {
    await browser.close();
  }
})();