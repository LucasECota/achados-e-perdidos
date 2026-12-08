import { Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import HomePage from './pages/HomePage.jsx';
import ItemsPage from './pages/ItemsPage.jsx';
import ItemDetailPage from './pages/ItemDetailPage.jsx';
import NewItemPage from './pages/NewItemPage.jsx';
import EditItemPage from './pages/EditItemPage.jsx';
import MyItemsPage from './pages/MyItemsPage.jsx';
import ConversationsPage from './pages/ConversationsPage.jsx';
import ConversationPage from './pages/ConversationPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import AccountPage from './pages/AccountPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route index element={<HomePage />} />
          <Route path="/objetos" element={<ItemsPage />} />
          <Route path="/objetos/novo" element={<NewItemPage />} />
          <Route path="/objetos/:id" element={<ItemDetailPage />} />
          <Route path="/objetos/:id/editar" element={<EditItemPage />} />
          <Route path="/minhas-publicacoes" element={<MyItemsPage />} />
          <Route path="/mensagens" element={<ConversationsPage />} />
          <Route path="/mensagens/:id" element={<ConversationPage />} />
          <Route path="/minha-conta" element={<AccountPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
