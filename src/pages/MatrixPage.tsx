import React from 'react';
import { css } from '@emotion/css';
import { GrafanaTheme2 } from '@grafana/data';
import { useStyles2, Card } from '@grafana/ui';

export const MatrixPage: React.FC = () => {
  const styles = useStyles2(getStyles);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>权限矩阵</h1>
        <p className={styles.subtitle}>可视化展示用户权限关系和冲突检测</p>
      </div>

      <Card>
        <div className={styles.placeholder}>
          <h3>权限矩阵功能开发中...</h3>
          <p>此页面将包含权限矩阵表格、权限冲突检测和可视化展示功能。</p>
        </div>
      </Card>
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
  placeholder: css`
    text-align: center;
    padding: ${theme.spacing(6)};
    color: ${theme.colors.text.secondary};
  `,
});