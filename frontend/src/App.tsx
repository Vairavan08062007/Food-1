import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { SignupProvider } from './context/SignupContext';
import AppRoutes from './routes/AppRoutes';

const App: React.FC = () => (
  <BrowserRouter>
    <SignupProvider>
      <AppRoutes />
    </SignupProvider>
  </BrowserRouter>
);

export default App;
