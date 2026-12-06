import { createBrowserRouter } from 'react-router';
// The DOM version of RouterProvider: it lets React update the page synchronously
// inside a view transition, so page changes can be animated.
import { RouterProvider } from 'react-router/dom';
import { I18nProvider } from './i18n.jsx';
import Shell from './Shell.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import SchedulePage from './pages/SchedulePage.jsx';
import CoursesPage from './pages/CoursesPage.jsx';
import CoursePage from './pages/CoursePage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import ResultsPage from './pages/ResultsPage.jsx';
import MessagesPage from './pages/MessagesPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import './App.css';

// The pages of the site, one URL per nav item.
// Why JavaScript (a router) instead of separate HTML files: all pages share the same
// state (a task checked off on the dashboard is also done on the Taken page, a message
// you read loses its "unread" dot everywhere). The router swaps only the content of
// <main>, keeps that state, and still gives every page a real URL: the back button,
// bookmarks and "open in new tab" all work like on a normal website.
const router = createBrowserRouter([
  {
    path: '/',
    element: <Shell />, // sidebar, tab bar, settings: the same on every page
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'rooster', element: <SchedulePage /> },
      { path: 'vakken', element: <CoursesPage /> },
      { path: 'vakken/:courseId', element: <CoursePage /> },
      { path: 'taken', element: <TasksPage /> },
      { path: 'resultaten', element: <ResultsPage /> },
      // ? = optional: /berichten shows the inbox, /berichten/m1 opens one message.
      { path: 'berichten/:messageId?', element: <MessagesPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export default function App() {
  return (
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>
  );
}
