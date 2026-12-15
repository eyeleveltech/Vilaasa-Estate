import React from "react";
import { Navigate, useParams } from "react-router-dom";

/**
 * Legacy route `/admin/franchises/:id/page` now consolidates cleanly into the
 * single Unified Franchise CMS Editor at `/admin/franchises/:id/edit`.
 */
export const AdminFranchisePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  if (!id) {
    return <Navigate to="/admin/franchises" replace />;
  }
  return <Navigate to={`/admin/franchises/${id}/edit`} replace />;
};
