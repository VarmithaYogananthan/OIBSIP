import {registerHooks} from 'node:module';

// Loaded only in the isolated test subprocess, never by the application.
const fixture = new URL('./razorpay-mock.mjs', import.meta.url).href;
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'razorpay') return {url: fixture, shortCircuit: true};
    return nextResolve(specifier, context);
  },
});
