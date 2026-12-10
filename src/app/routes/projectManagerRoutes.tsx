import React from 'react';
import { Route } from 'react-router-dom';
import { ProtectedRoute } from '../guards/ProtectedRoute';
import { RoleGuard } from '../guards/RoleGuard';
import { Lazy, lazyNamed } from './lazy';
import { RoutePlaceholder } from '../../shared/ui/placeholders/RoutePlaceholder';
import { Roles } from '../../shared/constants/roles';

const ProjectManagerLayout = lazyNamed(() => import('../layouts/ProjectManagerLayout'), 'ProjectManagerLayout');
const ProjectManagerDashboardPage = lazyNamed(() => import('../../features/project-manager/ProjectManagerDashboardPage'), 'ProjectManagerDashboardPage');
const ProjectManagerProjectsPage = lazyNamed(() => import('../../features/project-manager/ProjectManagerProjectsPage'), 'ProjectManagerProjectsPage');

export function ProjectManagerRoutes() {
  return (
    <Route
      path="/dashboard/project-manager"
      element={
        <ProtectedRoute>
          <RoleGuard requiredRoles={[Roles.projectManager]} children={<Lazy><ProjectManagerLayout /></Lazy>} />
        </ProtectedRoute>
      }
    >
      <Route index element={<Lazy><ProjectManagerDashboardPage /></Lazy>} />
      <Route path="projects" element={<Lazy><ProjectManagerProjectsPage /></Lazy>} />
      <Route path="tasks" element={<RoutePlaceholder nameKey="pm.routes.tasks" />} />
      <Route path="sprints" element={<RoutePlaceholder nameKey="pm.routes.sprints" />} />
      <Route path="roadmap" element={<RoutePlaceholder nameKey="pm.routes.roadmap" />} />
      <Route path="reports" element={<RoutePlaceholder nameKey="pm.routes.reports" />} />
      <Route path="messages" element={<RoutePlaceholder nameKey="pm.routes.messages" />} />
    </Route>
  );
}
