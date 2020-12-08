import React from 'react';
import { Tooltip } from '@material-ui/core';
import { Button } from 'antd';
import styles from './Toolbar.module.css';

const handleClick = e => e.stopPropagation();

const Toolbar = ({ tools, type }) => {
  const backgroundColor = type === 'TASK' ? '#e6f7ff' : '#ffffff';
  return (
    <div
      className={styles.Toolbar}
      onClick={handleClick}
      style={{ backgroundColor }}
    >
      {tools.map(({ description, disabled, onClick, url }, index) => (
        <Tooltip key={index} placement='left' title={description}>
          <Button
            className={styles.ToolbarBtn}
            disabled={disabled}
            shape='circle'
            onClick={onClick}
          >
            <img alt='toolbar-icon' className={styles.ToolbarIcon} src={url} />
          </Button>
        </Tooltip>
      ))}
    </div>
  );
};

export default Toolbar;
