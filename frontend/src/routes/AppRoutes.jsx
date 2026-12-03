import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../controllers/AuthController.jsx';
import LayoutInterno from '../views/components/LayoutInterno.jsx';
import Acervo from '../views/pages/Acervo.jsx';
import EsqueciSenha from '../views/pages/EsqueciSenha.jsx';
import Inicio from '../views/pages/Inicio.jsx';
import Login from '../views/pages/Login.jsx';
import MinhaLista from '../views/pages/MinhaLista.jsx';
import ContinuarLendo from '../views/pages/ContinuarLendo.jsx';
import DetalhesLivro from '../views/pages/DetalhesLivro.jsx';
import Leitura from '../views/pages/Leitura.jsx';
import MeuPerfil from '../views/pages/MeuPerfil.jsx';
import Configuracoes from '../views/pages/Configuracoes.jsx';
import Preferencias from '../views/pages/Preferencias.jsx';
import Cadastro from '../views/pages/Cadastro.jsx';
import NovaSenha from '../views/pages/NovaSenha.jsx';
import MelhoresAvaliados from '../views/pages/MelhoresAvaliados.jsx';
import MuralComentarios from '../views/pages/MuralComentarios.jsx';
import MinhaMeta from '../views/pages/MinhaMeta.jsx';

export default function AppRoutes() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/esqueci-senha" element={<EsqueciSenha />} />
          <Route path="/nova-senha" element={<NovaSenha />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/leitura/:id" element={<Leitura />} />
          <Route element={<LayoutInterno />}>
            <Route path="/inicio" element={<Inicio />} />
            <Route path="/acervo" element={<Acervo />} />
            <Route path="/melhores-avaliados" element={<MelhoresAvaliados />} />
            <Route path="/14-todos-comentarios" element={<MuralComentarios />} />
            <Route path="/minha-lista" element={<MinhaLista />} />
            <Route path="/continuar-lendo" element={<ContinuarLendo />} />
            <Route path="/detalhes/:id" element={<DetalhesLivro />} />
            <Route path="/meu-perfil" element={<MeuPerfil />} />
            <Route path="/configuracoes" element={<Configuracoes />} />
            <Route path="/preferencias-leitura" element={<Preferencias />} />
            <Route path="/minha-meta" element={<MinhaMeta />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
