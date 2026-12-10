import React from 'react';
import { Route } from 'react-router-dom';
import { ProtectedRoute } from '../guards/ProtectedRoute';
import { RoleGuard } from '../guards/RoleGuard';
import { Lazy, lazyNamed } from './lazy';
import { RoutePlaceholder } from '../../shared/ui/placeholders/RoutePlaceholder';
import { Roles } from '../../shared/constants/roles';

const ClientLayout = lazyNamed(() => import('../layouts/ClientLayout'), 'ClientLayout');
const ClientDashboardPage = lazyNamed(() => import('../../features/client/ClientDashboardPage'), 'ClientDashboardPage');
const ClientMessagesPage = lazyNamed(() => import('../../features/client/ClientMessagesPage'), 'ClientMessagesPage');
const ClientAccountPage = lazyNamed(() => import('../../features/client/ClientAccountPage'), 'ClientAccountPage');
const ClientProjectsPage = lazyNamed(() => import('../../features/client/projects/ClientProjectsPage'), 'ClientProjectsPage');
const ClientRoadmapPage = lazyNamed(() => import('../../features/client/roadmap/ClientRoadmapPage'), 'ClientRoadmapPage');
const ClientNotificationsPage = lazyNamed(() => import('../../features/client/notifications/ClientNotificationsPage'), 'ClientNotificationsPage');
const ContactPage = lazyNamed(() => import('../../features/contact/ContactPage'), 'ContactPage');

export function ClientRoutes() {
  return (
    <Route
      path="/dashboard/client"
      element={
        <ProtectedRoute>
          <RoleGuard requiredRoles={[Roles.client]} children={<Lazy><ClientLayout /></Lazy>} />
        </ProtectedRoute>
      }
    >
      <Route index element={<Lazy><ClientDashboardPage /></Lazy>} />
      <Route path="request" element={<Lazy><ClientDashboardPage /></Lazy>} />
      <Route path="account" element={<Lazy><ClientAccountPage /></Lazy>} />
      <Route path="projects" element={<Lazy><ClientProjectsPage /></Lazy>} />
      <Route path="invoices" element={<RoutePlaceholder nameKey="client.routes.invoices" />} />
      <Route path="messages" element={<Lazy><ClientMessagesPage /></Lazy>} />
      <Route path="contact" element={<Lazy><ContactPage /></Lazy>} />
      <Route path="roadmap" element={<Lazy><ClientRoadmapPage /></Lazy>} />
      <Route path="notifications" element={<Lazy><ClientNotificationsPage /></Lazy>} />
    </Route>
  );
}

