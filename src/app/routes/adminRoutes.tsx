import React from 'react';
import { Route } from 'react-router-dom';
import { ProtectedRoute } from '../guards/ProtectedRoute';
import { RoleGuard } from '../guards/RoleGuard';
import { Lazy, lazyNamed } from './lazy';
import { RoutePlaceholder } from '../../shared/ui/placeholders/RoutePlaceholder';
import { Roles } from '../../shared/constants/roles';

const AdminLayout = lazyNamed(() => import('../layouts/AdminLayout'), 'AdminLayout');
const AdminOverviewPage = lazyNamed(() => import('../../features/admin/AdminOverviewPage'), 'AdminOverviewPage');
const DevelopersAdminListPage = lazyNamed(() => import('../../features/admin/developers/DevelopersAdminListPage'), 'DevelopersAdminListPage');
const ServicesAdminPage = lazyNamed(() => import('../../features/admin/services/ServicesAdminPage'), 'ServicesAdminPage');
const QuotesAdminPage = lazyNamed(() => import('../../features/admin/quotes/QuotesAdminPage'), 'QuotesAdminPage');
const MessagesAdminPage = lazyNamed(() => import('../../features/admin/messages/MessagesAdminPage'), 'MessagesAdminPage');
const SettingsAdminPage = lazyNamed(() => import('../../features/admin/settings/SettingsAdminPage'), 'SettingsAdminPage');
const AdminAccountPage = lazyNamed(() => import('../../features/admin/account/AdminAccountPage'), 'AdminAccountPage');
const ProjectsAdminPage = lazyNamed(() => import('../../features/admin/projects/ProjectsAdminPage'), 'ProjectsAdminPage');
const InquiriesAdminPage = lazyNamed(() => import('../../features/admin/inquiries/InquiriesAdminPage'), 'InquiriesAdminPage');
const PortfoliosAdminPage = lazyNamed(() => import('../../features/admin/portfolios/PortfoliosAdminPage'), 'PortfoliosAdminPage');
const UsersAdminPage = lazyNamed(() => import('../../features/admin/users/UsersAdminPage'), 'UsersAdminPage');
const PricingAdminPage = lazyNamed(() => import('../../features/admin/pricing/PricingAdminPage'), 'PricingAdminPage');
const NewsletterAdminPage = lazyNamed(() => import('../../features/admin/newsletter/NewsletterAdminPage'), 'NewsletterAdminPage');

export function AdminRoutes() {
  return (
    <Route
      path="/dashboard/admin"
      element={
        <ProtectedRoute>
          <RoleGuard requiredRoles={[Roles.admin]} children={<Lazy><AdminLayout /></Lazy>} />
        </ProtectedRoute>
      }
    >
      <Route index element={<Lazy><AdminOverviewPage /></Lazy>} />
      <Route path="developers" element={<Lazy><DevelopersAdminListPage /></Lazy>} />
      <Route path="services" element={<Lazy><PricingAdminPage /></Lazy>} />
      <Route path="homepage" element={<RoutePlaceholder nameKey="admin.routes.homepage" />} />
      <Route path="inquiries" element={<Lazy><InquiriesAdminPage /></Lazy>} />
      <Route path="quotes" element={<Lazy><QuotesAdminPage /></Lazy>} />
      <Route path="messages" element={<Lazy><MessagesAdminPage /></Lazy>} />
      <Route path="projects" element={<Lazy><ProjectsAdminPage /></Lazy>} />
      <Route path="pricing" element={<Lazy><PricingAdminPage /></Lazy>} />
      <Route path="newsletter" element={<Lazy><NewsletterAdminPage /></Lazy>} />
      <Route path="translations" element={<RoutePlaceholder nameKey="admin.routes.translations" />} />
      <Route path="media" element={<RoutePlaceholder nameKey="admin.routes.media" />} />
      <Route path="operations" element={<Lazy><UsersAdminPage /></Lazy>} />
      <Route path="settings" element={<Lazy><SettingsAdminPage /></Lazy>} />
      <Route path="account" element={<Lazy><AdminAccountPage /></Lazy>} />
    </Route>
  );
}

