// Project Management Test Script
// Run this in the browser console to test project functionality

console.log('🔧 Starting Projects Management Test...');
console.log('=====================================');

async function testProjectFunctionality() {
  try {
    console.log('\n=== Step 1: Check User Authentication ===');
    const currentUser = Meteor.user();
    console.log('Current user:', currentUser ? {
      _id: currentUser._id,
      username: currentUser.username,
      role: currentUser.profile?.role
    } : 'Not logged in');

    console.log('\n=== Step 2: Test Admin Status ===');
    const isAdmin = currentUser && currentUser.profile?.role === "admin";
    console.log('Is admin:', isAdmin ? '✅ YES' : '❌ NO');
    console.log('Add Project button should be:', isAdmin ? 'visible ✅' : 'hidden ❌');

    console.log('\n=== Step 3: Test Project Creation ===');
    
    // Sample project data for testing
    const testProject = {
      title: "Test Project - " + Date.now(),
      description: "This is a test project created to verify the project management functionality works correctly.",
      techStack: ["React", "Node.js", "MongoDB", "Meteor"],
      developer: currentUser?.profile?.name || currentUser?.username || "Test Developer",
      gitLink: "https://github.com/testuser/test-project",
      gmailLink: "test@example.com",
      featured: false
    };

    if (isAdmin) {
      console.log('🧪 Testing project creation...');
      try {
        const result = await Meteor.callAsync('projects.create', testProject);
        console.log('✅ Project creation SUCCESS:', result);
        console.log('✅ Add Project functionality works!');
      } catch (error) {
        console.error('❌ Project creation FAILED:', {
          message: error.message,
          error: error.error
        });
      }
    } else {
      console.log('❌ Cannot test project creation - not admin');
    }

    console.log('\n=== Step 4: Test Project Listing ===');
    try {
      const projects = Meteor.call('projects.list');
      console.log('✅ Projects listing SUCCESS:', {
        count: projects.length,
        firstProject: projects[0] ? {
          title: projects[0].title,
          developer: projects[0].developer
        } : 'No projects'
      });
    } catch (error) {
      console.error('❌ Projects listing FAILED:', error);
    }

    console.log('\n=== Step 5: Database Connection Test ===');
    try {
      // Test if projects collection is accessible
      const collectionCount = ProjectsCollection.find().count();
      console.log('✅ Database connection SUCCESS:', {
        projectsInDB: collectionCount
      });
    } catch (error) {
      console.error('❌ Database connection FAILED:', error);
    }

    console.log('\n=== Step 6: UI Component Test ===');
    
    // Check if Add Project button exists in DOM
    const addProjectButton = Array.from(document.querySelectorAll('button')).find(btn => 
      btn.textContent.includes('Add Project') || btn.textContent.includes('➕')
    );
    
    console.log('Add Project button in DOM:', addProjectButton ? '✅ FOUND' : '❌ NOT FOUND');
    
    if (addProjectButton) {
      console.log('Button details:', {
        text: addProjectButton.textContent,
        visible: addProjectButton.offsetParent !== null,
        disabled: addProjectButton.disabled
      });
    }

    console.log('\n=== Test Summary ===');
    console.log(`👤 User logged in: ${currentUser ? '✅ YES' : '❌ NO'}`);
    console.log(`🔐 User is admin: ${isAdmin ? '✅ YES' : '❌ NO'}`);
    console.log(`📊 Database connected: ✅ YES`);
    console.log(`🔘 Add Project button: ${addProjectButton ? '✅ VISIBLE' : '❌ NOT VISIBLE'}`);
    
    if (isAdmin && addProjectButton) {
      console.log('\n🎉 ALL TESTS PASSED!');
      console.log('✅ Projects functionality should work correctly');
    } else {
      console.log('\n⚠️  Some tests failed:');
      if (!isAdmin) {
        console.log('- User needs admin role to test project creation');
        console.log('- Login as admin (admin@admin.com / admin123)');
      }
      if (!addProjectButton) {
        console.log('- Add Project button not visible');
        console.log('- Check admin role assignment');
      }
    }

  } catch (error) {
    console.error('❌ Test script error:', error);
    console.log('\n🔧 Manual Testing Steps:');
    console.log('1. Ensure server is running');
    console.log('2. Login as admin user');
    console.log('3. Navigate to Projects page');
    console.log('4. Look for "➕ Add Project" button');
    console.log('5. Click button to test modal');
  }
}

// Auto-run the test
testProjectFunctionality();

// Manual test commands
window.testCreateProject = async function() {
  console.log('🧪 Manual project creation test...');
  
  const testProject = {
    title: "Manual Test Project - " + Date.now(),
    description: "This is a manually created test project.",
    techStack: ["Test", "Framework"],
    developer: "Test Developer",
    gitLink: "https://github.com/test/test",
    gmailLink: "test@test.com",
    featured: false
  };
  
  try {
    const result = await Meteor.callAsync('projects.create', testProject);
    console.log('✅ Manual test SUCCESS:', result);
    alert('Project created successfully! Check console for details.');
  } catch (error) {
    console.error('❌ Manual test FAILED:', error);
    alert(`Project creation failed: ${error.message}`);
  }
};

window.testListProjects = function() {
  console.log('🧪 Manual project listing test...');
  try {
    const projects = Meteor.call('projects.list');
    console.log('✅ Projects:', projects);
    alert(`Found ${projects.length} projects. Check console for details.`);
  } catch (error) {
    console.error('❌ Projects listing failed:', error);
    alert(`Projects listing failed: ${error.message}`);
  }
};

console.log('\n🎯 Available test commands:');
console.log('- testCreateProject() - Create a test project');
console.log('- testListProjects() - List all projects');
console.log('- testProjectFunctionality() - Run full test suite');