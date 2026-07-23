// src/App.jsx
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './AppRoutes';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';


export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}