import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import './index.css';
import { DashboardPage } from './pages/DashboardPage';
import { ExamResultPage } from './pages/ExamResultPage';
import { ExamRunPage } from './pages/ExamRunPage';
import { ExamsPage } from './pages/ExamsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PracticePage } from './pages/PracticePage';
import { PracticePickerPage } from './pages/PracticePickerPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { ReviewPage } from './pages/ReviewPage';
import { SettingsPage } from './pages/SettingsPage';
import { TopicDetailPage } from './pages/TopicDetailPage';
import { TopicsPage } from './pages/TopicsPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="trilha" element={<TopicsPage />} />
          <Route path="trilha/:topicId" element={<TopicDetailPage />} />
          <Route path="praticar" element={<PracticePickerPage />} />
          <Route path="praticar/:scope" element={<PracticePage />} />
          <Route path="simulados" element={<ExamsPage />} />
          <Route path="simulados/:attemptId" element={<ExamRunPage />} />
          <Route path="simulados/:attemptId/resultado" element={<ExamResultPage />} />
          <Route path="revisao" element={<ReviewPage />} />
          <Route path="materiais" element={<ResourcesPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
