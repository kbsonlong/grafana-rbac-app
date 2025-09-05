import React from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2, Card, Stat, Icon } from '@grafana/ui';

export const DashboardPage: React.FC = () => {
  const styles = useStyles2(getStyles);

  // Mock data - replace with real API calls
  const stats = {
    totalRoles: 12,
    totalUsers: 156,
    totalPermissions: 45,
    recentActions: 23,
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>RBAC 管理概览</h1>
        <p className={styles.subtitle}>权限管理系统总览和快速操作</p>
      </div>

      <div className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <Stat
            title="总角色数"
            value={stats.totalRoles}
            colorMode="value"
            graphMode="none"
            icon={<Icon name="users-alt" size="xl" />}
          />
        </Card>
        
        <Card className={styles.statCard}>
          <Stat
            title="总用户数"
            value={stats.totalUsers}
            colorMode="value"
            graphMode="none"
            icon={<Icon name="user" size="xl" />}
          />
        </Card>
        
        <Card className={styles.statCard}>
          <Stat
            title="权限数量"
            value={stats.totalPermissions}
            colorMode="value"
            graphMode="none"
            icon={<Icon name="shield" size="xl" />}
          />
        </Card>
        
        <Card className={styles.statCard}>
          <Stat
            title="近期操作"
            value={stats.recentActions}
            colorMode="value"
            graphMode="none"
            icon={<Icon name="history" size="xl" />}
          />
        </Card>
      </div>

      <div className={styles.quickActions}>
        <Card>
          <div className={styles.cardHeader}>
            <h3>快速操作</h3>
          </div>
          <div className={styles.actionGrid}>
            <button className={styles.actionButton}>
              <Icon name="plus" />
              <span>创建角色</span>
            </button>
            <button className={styles.actionButton}>
              <Icon name="user-plus" />
              <span>分配权限</span>
            </button>
            <button className={styles.actionButton}>
              <Icon name="table" />
              <span>查看矩阵</span>
            </button>
            <button className={styles.actionButton}>
              <Icon name="download" />
              <span>导出报告</span>
            </button>
          </div>
        </Card>
      </div>

      <div className={styles.recentActivity}>
        <Card>
          <div className={styles.cardHeader}>
            <h3>最近活动</h3>
          </div>
          <div className={styles.activityList}>
            <div className={styles.activityItem}>
              <Icon name="user-plus" className={styles.activityIcon} />
              <div>
                <div className={styles.activityTitle}>用户 john@example.com 被分配了 Dashboard Editor 角色</div>
                <div className={styles.activityTime}>2 分钟前</div>
              </div>
            </div>
            <div className={styles.activityItem}>
              <Icon name="plus" className={styles.activityIcon} />
              <div>
                <div className={styles.activityTitle}>创建了新角色 "Alert Manager"</div>
                <div className={styles.activityTime}>15 分钟前</div>
              </div>
            </div>
            <div className={styles.activityItem}>
              <Icon name="shield" className={styles.activityIcon} />
              <div>
                <div className={styles.activityTitle}>更新了权限 "datasources:write"</div>
                <div className={styles.activityTime}>1 小时前</div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

const getStyles = (theme: GrafanaTheme2) => ({
  container: css`
    max-width: 1200px;
  `,
  header: css`
    margin-bottom: ${theme.spacing(4)};
  `,
  subtitle: css`
    color: ${theme.colors.text.secondary};
    margin: ${theme.spacing(1, 0, 0, 0)};
  `,
  statsGrid: css`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: ${theme.spacing(3)};
    margin-bottom: ${theme.spacing(4)};
  `,
  statCard: css`
    padding: ${theme.spacing(3)};
  `,
  quickActions: css`
    margin-bottom: ${theme.spacing(4)};
  `,
  cardHeader: css`
    padding: ${theme.spacing(3, 3, 2, 3)};
    border-bottom: 1px solid ${theme.colors.border.medium};
    
    h3 {
      margin: 0;
      font-size: ${theme.typography.h4.fontSize};
    }
  `,
  actionGrid: css`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: ${theme.spacing(2)};
    padding: ${theme.spacing(3)};
  `,
  actionButton: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(2)};
    padding: ${theme.spacing(2, 3)};
    background: ${theme.colors.background.primary};
    border: 1px solid ${theme.colors.border.medium};
    border-radius: ${theme.shape.borderRadius()};
    color: ${theme.colors.text.primary};
    cursor: pointer;
    transition: all 0.2s ease;
    
    &:hover {
      background: ${theme.colors.action.hover};
      border-color: ${theme.colors.primary.main};
    }
  `,
  recentActivity: css`
    margin-bottom: ${theme.spacing(4)};
  `,
  activityList: css`
    padding: ${theme.spacing(3)};
  `,
  activityItem: css`
    display: flex;
    align-items: flex-start;
    gap: ${theme.spacing(2)};
    padding: ${theme.spacing(2, 0)};
    border-bottom: 1px solid ${theme.colors.border.weak};
    
    &:last-child {
      border-bottom: none;
    }
  `,
  activityIcon: css`
    color: ${theme.colors.primary.main};
    margin-top: ${theme.spacing(0.5)};
  `,
  activityTitle: css`
    font-weight: ${theme.typography.fontWeightMedium};
    margin-bottom: ${theme.spacing(0.5)};
  `,
  activityTime: css`
    color: ${theme.colors.text.secondary};
    font-size: ${theme.typography.bodySmall.fontSize};
  `,
});