import React from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2, Icon } from '@grafana/ui';
import { Link, useLocation } from 'react-router-dom';

interface NavigationItem {
  path: string;
  label: string;
  icon: string;
}

const navigationItems: NavigationItem[] = [
  { path: '/', label: '概览', icon: 'apps' },
  { path: '/roles', label: '角色管理', icon: 'users-alt' },
  { path: '/users', label: '用户权限', icon: 'user' },
  { path: '/matrix', label: '权限矩阵', icon: 'table' },
  { path: '/audit', label: '审计日志', icon: 'history' },
];

export const Navigation: React.FC = () => {
  const styles = useStyles2(getStyles);
  const location = useLocation();

  return (
    <nav className={styles.navigation}>
      <div className={styles.header}>
        <Icon name="shield" size="lg" className={styles.logo} />
        <h2 className={styles.title}>RBAC 管理</h2>
      </div>
      
      <ul className={styles.navList}>
        {navigationItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
              >
                <Icon name={item.icon as any} className={styles.navIcon} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

const getStyles = (theme: GrafanaTheme2) => ({
  navigation: css`
    width: 250px;
    background: ${theme.colors.background.secondary};
    border-right: 1px solid ${theme.colors.border.medium};
    display: flex;
    flex-direction: column;
  `,
  header: css`
    padding: ${theme.spacing(3)};
    border-bottom: 1px solid ${theme.colors.border.medium};
    display: flex;
    align-items: center;
    gap: ${theme.spacing(2)};
  `,
  logo: css`
    color: ${theme.colors.primary.main};
  `,
  title: css`
    margin: 0;
    font-size: ${theme.typography.h4.fontSize};
    font-weight: ${theme.typography.h4.fontWeight};
    color: ${theme.colors.text.primary};
  `,
  navList: css`
    list-style: none;
    padding: 0;
    margin: 0;
    flex: 1;
  `,
  navItem: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(2)};
    padding: ${theme.spacing(2, 3)};
    color: ${theme.colors.text.secondary};
    text-decoration: none;
    transition: all 0.2s ease;
    
    &:hover {
      background: ${theme.colors.action.hover};
      color: ${theme.colors.text.primary};
    }
  `,
  navItemActive: css`
    background: ${theme.colors.action.selected};
    color: ${theme.colors.primary.main};
    border-right: 3px solid ${theme.colors.primary.main};
  `,
  navIcon: css`
    font-size: 16px;
  `,
});