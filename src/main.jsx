import React from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
// import LandingPage from '../practices/Day4/Landingpage.jsx';
// import LandingPage2 from '../practices/Day5/LandingPage2.jsx';
import LoginPage from '../practices/Day7/LoginPage.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* <LandingPage theme="green" /> */}
    {/* <LandingPage2 /> */}
    <LoginPage />
  </React.StrictMode>
);
