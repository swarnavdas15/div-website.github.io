import React from 'react';

const DebugTest = () => {
  console.log('DebugTest component is rendering!');
  
  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      background: 'red',
      color: 'white',
      padding: '20px',
      borderRadius: '10px',
      fontSize: '24px',
      zIndex: '9999'
    }}>
      ✅ React is working! Check console for more info.
    </div>
  );
};

export default DebugTest;