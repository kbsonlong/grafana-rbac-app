import React, { useState } from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2, Button, Input, Card, Icon, Table, Column } from '@grafana/ui';
import { Role } from '../types/role';

export const RolesPage: React.FC = () => {
  const styles = useStyles2(getStyles);
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data - replace with real API calls
  const mockRoles: Role[] = [
    {
      id: '1',
      name: 'Dashboard Editor',
      description: '可以创建和编辑仪表板',
      permissions: ['dashboards:read', 'dashboards:write'],
      createdBy: 'admin',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      isActive: true,
    },
    {
      id: '2',
      name: 'Data Source Manager',
      description: '可以管理数据源',
      permissions: ['datasources:read', 'datasources:write'],
      createdBy: 'admin',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      isActive: true,
    },
  ];

  const columns: Array<Column<Role>> = [
    {
      id: 'name',
      header: '角色名称',
      cell: ({ cell: { value } }) => <strong>{value}</strong>,
    },
    {
      id: 'description',
      header: '描述',
      cell: ({ cell: { value } }) => value || '-',
    },
    {
      id: 'permissions',
      header: '权限数量',
      cell: ({ row: { original } }) => (
        <span className={styles.permissionCount}>
          {original.permissions.length} 个权限
        </span>
      ),
    },
    {
      id: 'isActive',
      header: '状态',
      cell: ({ cell: { value } }) => (
        <span className={value ? styles.statusActive : styles.statusInactive}>
          {value ? '启用' : '禁用'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '操作',
      cell: ({ row: { original } }) => (
        <div className={styles.actions}>
          <Button size="sm" variant="secondary" icon="edit">
            编辑
          </Button>
          <Button size="sm" variant="destructive" icon="trash-alt">
            删除
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>角色管理</h1>
          <p className={styles.subtitle}>创建和管理自定义角色及其权限</p>
        </div>
        <Button icon="plus" onClick={() => console.log('Create role')}>
          创建角色
        </Button>
      </div>

      <Card className={styles.card}>
        <div className={styles.toolbar}>
          <Input
            placeholder="搜索角色..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.currentTarget.value)}
            prefix={<Icon name="search" />}
            width={40}
          />
          <div className={styles.toolbarActions}>
            <Button variant="secondary" icon="download">
              导出
            </Button>
            <Button variant="secondary" icon="sync">
              刷新
            </Button>
          </div>
        </div>

        <Table data={mockRoles} columns={columns} />
      </Card>
    </div>
  );
};

const getStyles = (theme: GrafanaTheme2) => ({
  container: css`
    max-width: 1200px;
  `,
  header: css`
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: ${theme.spacing(4)};
  `,
  subtitle: css`
    color: ${theme.colors.text.secondary};
    margin: ${theme.spacing(1, 0, 0, 0)};
  `,
  card: css`
    padding: 0;
  `,
  toolbar: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: ${theme.spacing(3)};
    border-bottom: 1px solid ${theme.colors.border.medium};
  `,
  toolbarActions: css`
    display: flex;
    gap: ${theme.spacing(2)};
  `,
  permissionCount: css`
    color: ${theme.colors.text.secondary};
    font-size: ${theme.typography.bodySmall.fontSize};
  `,
  statusActive: css`
    color: ${theme.colors.success.main};
    font-weight: ${theme.typography.fontWeightMedium};
  `,
  statusInactive: css`
    color: ${theme.colors.error.main};
    font-weight: ${theme.typography.fontWeightMedium};
  `,
  actions: css`
    display: flex;
    gap: ${theme.spacing(1)};
  `,
});