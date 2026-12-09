import React from 'react';
import * as ReactDOMClient from 'react-dom/client';
import htm from 'htm';
import 'bootstrap/dist/css/bootstrap.min.css';
import * as bootstrap from 'bootstrap';
import LandingPage from '../practices/Day4/Landingpage.jsx';

// Bind HTM to React.createElement so .php files can write JSX-like markup without .jsx files
const html = htm.bind(React.createElement);

// Expose React, Bootstrap, and any extra npm libraries/components to your .php pages
window.React = React;
window.ReactDOM = ReactDOMClient;
window.html = html;
window.bootstrap = bootstrap;
window.ReactLibs = {
  React,
  ReactDOM: ReactDOMClient,
  html,
  bootstrap,
  LandingPage,
  // To add more npm React libraries:
  // 1. Run: npm install <library-name>
  // 2. Import it above and add it here
  // 3. Run: npm run build (or leave `npm run watch` running)
};
