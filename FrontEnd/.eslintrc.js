module.exports = {
  extends: ['react-app', 'react-app/jest'],
  rules: {
    'no-unused-vars': 'warn',
    'no-useless-escape': 'warn',
    'no-undef': 'warn'
  },
  env: {
    browser: true,
    node: true,
    es6: true
  }
};
