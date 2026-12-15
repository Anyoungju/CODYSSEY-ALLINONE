import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SessionProvider } from './hooks/useSession';
import Layout from './components/Layout';
import Access from './components/Access';
import Home from './pages/Home';
import Ideas from './pages/Ideas';
import IdeaDetail from './pages/IdeaDetail';
import { NewIdea, EditIdea } from './pages/IdeaEditor';
import Login from './pages/Login';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import './style.css';

createRoot(document.getElementById('root')).render(<StrictMode><BrowserRouter basename={import.meta.env.BASE_URL}><SessionProvider><Routes><Route element={<Layout/>}><Route index element={<Home/>}/><Route path="login" element={<Login/>}/><Route path="ideas" element={<Access><Ideas/></Access>}/><Route path="ideas/new" element={<Access><NewIdea/></Access>}/><Route path="ideas/:id" element={<Access><IdeaDetail/></Access>}/><Route path="ideas/:id/edit" element={<Access><EditIdea/></Access>}/><Route path="settings" element={<Settings/>}/><Route path="*" element={<NotFound/>}/></Route></Routes></SessionProvider></BrowserRouter></StrictMode>);
