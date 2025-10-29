import React from 'react';

const Loader = ({ message = 'Loading...', size = 'medium' }) => {
  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return {
          container: '40px',
          spinner: '30px',
          dot: '6px'
        };
      case 'large':
        return {
          container: '80px',
          spinner: '60px',
          dot: '12px'
        };
      default:
        return {
          container: '60px',
          spinner: '40px',
          dot: '8px'
        };
    }
  };

  const sizeClasses = getSizeClasses();

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      minHeight: '200px'
    }}>
      {/* Spinner Container */}
      <div style={{
        position: 'relative',
        width: sizeClasses.container,
        height: sizeClasses.container,
        marginBottom: '20px'
      }}>
        {/* Outer Ring */}
        <div
          style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            border: `3px solid transparent`,
            borderTop: `3px solid #667eea`,
            borderRadius: '50%',
            animation: 'loader-spin 1.2s linear infinite',
            boxSizing: 'border-box'
          }}
        />

        {/* Inner Ring */}
        <div
          style={{
            position: 'absolute',
            top: '15%',
            left: '15%',
            width: '70%',
            height: '70%',
            border: `2px solid transparent`,
            borderTop: `2px solid #764ba2`,
            borderRadius: '50%',
            animation: 'loader-spin 0.8s linear infinite reverse',
            boxSizing: 'border-box'
          }}
        />

        {/* Center Dot */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: sizeClasses.dot,
            height: sizeClasses.dot,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '50%',
            animation: 'loader-pulse 1.5s ease-in-out infinite'
          }}
        />
      </div>

      {/* Loading Text */}
      <div style={{
        fontSize: '1.1rem',
        fontWeight: '600',
        color: '#667eea',
        textAlign: 'center',
        animation: 'loader-fade 2s ease-in-out infinite',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
      }}>
        {message}
      </div>

      {/* Dots Animation */}
      <div style={{
        display: 'flex',
        gap: '4px',
        marginTop: '15px'
      }}>
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            style={{
              width: '8px',
              height: '8px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '50%',
              animation: `loader-bounce 1.4s ease-in-out infinite`,
              animationDelay: `${index * 0.2}s`
            }}
          />
        ))}
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes loader-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes loader-pulse {
          0%, 100% { 
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
          }
          50% { 
            transform: translate(-50%, -50%) scale(1.2);
            opacity: 0.7;
          }
        }

        @keyframes loader-bounce {
          0%, 80%, 100% { 
            transform: translateY(0);
            opacity: 0.7;
          }
          40% { 
            transform: translateY(-8px);
            opacity: 1;
          }
        }

        @keyframes loader-fade {
          0%, 100% { 
            opacity: 1;
          }
          50% { 
            opacity: 0.6;
          }
        }

        /* Loading container specific styles */
        .loader-container {
          background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
          border-radius: 15px;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(102, 126, 234, 0.1);
        }
      `}</style>
    </div>
  );
};

export default Loader;