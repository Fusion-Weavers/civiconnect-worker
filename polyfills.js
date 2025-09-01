// Minimal polyfills for React Native
if (typeof global !== 'undefined') {
  // Ensure setImmediate is available
  if (typeof global.setImmediate === 'undefined') {
    global.setImmediate = (callback, ...args) => {
      return setTimeout(callback, 0, ...args);
    };
  }

  if (typeof global.clearImmediate === 'undefined') {
    global.clearImmediate = (id) => {
      clearTimeout(id);
    };
  }

  // Only add process and Buffer if they don't exist and we're in React Native
  if (typeof global.process === 'undefined' && typeof window === 'undefined') {
    try {
      global.process = require('process');
    } catch (e) {
      // Fallback process object
      global.process = {
        env: {},
        platform: 'react-native',
        version: '16.0.0',
        versions: { node: '16.0.0' }
      };
    }
  }

  if (typeof global.Buffer === 'undefined' && typeof window === 'undefined') {
    try {
      global.Buffer = require('buffer').Buffer;
    } catch (e) {
      // Buffer not available, skip
    }
  }
}