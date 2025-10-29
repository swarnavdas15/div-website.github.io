// Quick database test for projects
// Run this in the browser console to test if projects can be saved and retrieved

async function testProjectDatabase() {
  console.log('🧪 Testing Project Database Functionality...');
  console.log('=========================================');
  
  try {
    // Test 1: Check if collection exists and is accessible
    console.log('📊 Test 1: Collection Access');
    console.log('ProjectsCollection exists:', typeof ProjectsCollection !== 'undefined');
    console.log('Collection type:', typeof ProjectsCollection);
    console.log('Has find method:', typeof ProjectsCollection?.find === 'function');
    
    if (!ProjectsCollection || !ProjectsCollection.find) {
      console.error('❌ ProjectsCollection not properly available');
      return;
    }
    
    // Test 2: Check current projects
    console.log('\n📊 Test 2: Current Projects');
    const currentProjects = ProjectsCollection.find({}).fetch();
    console.log('Current projects count:', currentProjects.length);
    console.log('Current projects:', currentProjects);
    
    // Test 3: Try to create a test project
    console.log('\n📊 Test 3: Test Project Creation');
    const testProject = {
      title: 'Database Test Project ' + Date.now(),
      description: 'This is a test project created via browser console to verify database connectivity.',
      techStack: ['JavaScript', 'Meteor'],
      developer: 'Console Test User',
      gitLink: 'https://github.com/test',
      gmailLink: 'test@example.com',
      featured: false
    };
    
    try {
      const result = await Meteor.callAsync('projects.create', testProject);
      console.log('✅ Test project creation result:', result);
      
      // Test 4: Check if project appears
      console.log('\n📊 Test 4: Verification');
      setTimeout(() => {
        const newProjects = ProjectsCollection.find({}).fetch();
        console.log('Projects after creation:', newProjects.length);
        console.log('Latest projects:', newProjects);
      }, 1000);
      
    } catch (createError) {
      console.error('❌ Test project creation failed:', createError);
      console.error('Error details:', createError.message, createError.error);
    }
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
    console.error('Error stack:', error.stack);
  }
  
  console.log('\n🏁 Database test complete');
}

// Add the function to window for easy access
if (typeof window !== 'undefined') {
  window.testProjectDatabase = testProjectDatabase;
  console.log('🔧 Test function ready! Run testProjectDatabase() in console');
}

// Also export for server-side testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { testProjectDatabase };
}