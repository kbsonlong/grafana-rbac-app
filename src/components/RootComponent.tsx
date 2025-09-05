import React from 'react';
import { AppRootProps } from '@grafana/data';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { css } from '@emotion/css';
import { useStyles2 } from '@grafana/ui';
import { GrafanaTheme2 } from '@grafana/data';

// Import pages
import { DashboardPage } from '../pages/DashboardPage';
import { RolesPage } from '../pages/RolesPage';
import { UsersPage } from '../pages/UsersPage';
import { MatrixPage } from '../pages/MatrixPage';
import { AuditPage } from '../pages/AuditPage';

// Import components
import { Navigation } from './Navigation';
import { AppConfig } from '../types/config';

interface RootComponentProps extends AppRootProps<AppConfig> {}

export const RootComponent: React.FC<RootComponentProps> = ({ meta, basename }) => {
  const styles = useStyles2(getStyles);

  return (
    <Router basename={basename}>
      <div className={styles.container}>
        <Navigation />
        <main className={styles.content}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/roles" element={<RolesPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/matrix" element={<MatrixPage />} />
            <Route path="/audit" element={<AuditPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

const getStyles = (theme: GrafanaTheme2) => ({
  container: css`
    display: flex;
    height: 100vh;
    background: ${theme.colors.background.primary};
  `,
  content: css`
    flex: 1;
    padding: ${theme.spacing(3)};
    overflow-y: auto;
  `,
});