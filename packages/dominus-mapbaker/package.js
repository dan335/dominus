Package.describe({
  name: 'dominus-mapbaker',
  version: '0.0.1',
  summary: 'Mapbaker for Dominus',
  git: 'https://github.com/dan335/dominus',
  documentation: 'README.md'
});

Package.onUse(function(api) {
  //api.versionsFrom('1.2');
  api.use([
    'dominus-init',
    'dominus-mapmaker',
    'dominus-settings',
    'danimal:hx@1.0.9',
    'classcraft:knox@0.9.11',
    'fetch',
    'dominus-minimap',
    'ejson'
  ]);
  api.addFiles([
    'mapbaker.js',
  ], 'server');
  api.addAssets([
    'fonts/DejaVuSerif.ttf',
  ], 'server');
  api.export('Mapbaker', 'server');
});

Package.onTest(function(api) {
  api.use(['tinytest', 'underscore']);
  api.use('dominus-init');
  api.use('dominus-mapbaker');
  api.use('dominus-mapmaker', 'server');
  api.addFiles('mapbaker-tests.js', 'server');
});

