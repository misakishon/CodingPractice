import React from 'react';
import { createRoot } from 'react-dom/client';
import LandingPage from '../practices/Day4/Landingpage.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LandingPage theme="green" />
  </React.StrictMode>
);
