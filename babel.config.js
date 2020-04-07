module.exports = function (api) {
  const isTest = api.env('test');

  return {
    presets: [
      [
        '@babel/preset-env',
        isTest
          ? { targets: { node: 'current' } }
          : {
              modules: false,
              targets: { browsers: ['>0.2%', 'not dead', 'not op_mini all'] }
            }
      ],
      '@babel/preset-react'
    ]
  };
};
