// ESM karma config
import karmaEsm from '@open-wc/karma-esm';
import karmaMocha from 'karma-mocha';
import karmaCoverage from 'karma-coverage';
import karmaChrome from 'karma-chrome-launcher';
import puppeteer from 'puppeteer';

process.env.CHROME_BIN = puppeteer.executablePath();

export default (config) => {
  config.set({
    basePath: '',
    frameworks: ['esm', 'mocha'],


    files: [
		      { pattern: 'test/shims/process-shim.js', type: 'module', included: true, served: true, watched: false },

      { pattern: 'src/**/*.js', type: 'module', included: false, served: true, watched: true },
      { pattern: 'test/**/*.test.js', type: 'module' },
    ],

    esm: {
      coverage: true,
      nodeResolve: true,
      exclude: ['test/**/*.js'],
    },

    reporters: ['progress', 'coverage'],
    coverageReporter: {
      dir: 'coverage',
      reporters: [{ type: 'text-summary' }, { type: 'html' }],

    },

    browsers: ['ChromeHeadless'],
    singleRun: true,
    plugins: [karmaEsm, karmaMocha, karmaCoverage, karmaChrome],
  });
};
