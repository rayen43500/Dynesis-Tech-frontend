import React from 'react';
import { Route } from 'react-router-dom';
import { ProtectedRoute } from '../guards/ProtectedRoute';
import { RoleGuard } from '../guards/RoleGuard';
import { Lazy, lazyNamed } from './lazy';
import { Roles } from '../../shared/constants/roles';
import { RoutePlaceholder } from '../../shared/ui/placeholders/RoutePlaceholder';

const DeveloperLayout = lazyNamed(() => import('../layouts/DeveloperLayout'), 'DeveloperLayout');
const DeveloperDashboardPage = lazyNamed(() => import('../../features/developer/DeveloperDashboardPage'), 'DeveloperDashboardPage');
const DeveloperProjectsPage = lazyNamed(() => import('../../features/developer/DeveloperProjectsPage'), 'DeveloperProjectsPage');
const DeveloperTasksPage = lazyNamed(() => import('../../features/developer/DeveloperTasksPage'), 'DeveloperTasksPage');
const DeveloperTimePage = lazyNamed(() => import('../../features/developer/DeveloperTimePage'), 'DeveloperTimePage');
const DeveloperBugsPage = lazyNamed(() => import('../../features/developer/DeveloperBugsPage'), 'DeveloperBugsPage');
const DeveloperDeploymentsPage = lazyNamed(() => import('../../features/developer/DeveloperDeploymentsPage'), 'DeveloperDeploymentsPage');
const DeveloperLeavesPage = lazyNamed(() => import('../../features/developer/DeveloperLeavesPage'), 'DeveloperLeavesPage');
const DeveloperAccountPage = lazyNamed(() => import('../../features/developer/account/DeveloperAccountPage'), 'DeveloperAccountPage');

export function DeveloperRoutes() {
  return (
    <Route
      path="/dashboard/developer"
      element={
        <ProtectedRoute>
          <RoleGuard requiredRoles={[Roles.developer]} children={<Lazy><DeveloperLayout /></Lazy>} />
        </ProtectedRoute>
      }
    >
      <Route index element={<Lazy><DeveloperDashboardPage /></Lazy>} />
      <Route path="projects" element={<Lazy><DeveloperProjectsPage /></Lazy>} />
      <Route path="tasks" element={<Lazy><DeveloperTasksPage /></Lazy>} />
      <Route path="kanban" element={<Lazy><DeveloperTasksPage /></Lazy>} />
      <Route path="time" element={<Lazy><DeveloperTimePage /></Lazy>} />
      <Route path="deliverables" element={<RoutePlaceholder nameKey="developer.routes.deliverables" />} />
      <Route path="bugs" element={<Lazy><DeveloperBugsPage /></Lazy>} />
      <Route path="deployments" element={<Lazy><DeveloperDeploymentsPage /></Lazy>} />
      <Route path="documents" element={<RoutePlaceholder nameKey="developer.routes.documents" />} />
      <Route path="messages" element={<RoutePlaceholder nameKey="developer.routes.messages" />} />
      <Route path="calendar" element={<RoutePlaceholder nameKey="developer.routes.calendar" />} />
      <Route path="leaves" element={<Lazy><DeveloperLeavesPage /></Lazy>} />
      <Route path="performance" element={<Lazy><DeveloperDashboardPage /></Lazy>} />
      <Route path="account" element={<Lazy><DeveloperAccountPage /></Lazy>} />
      <Route path="profile" element={<RoutePlaceholder nameKey="developer.routes.profile" />} />
    </Route>
  );
}
