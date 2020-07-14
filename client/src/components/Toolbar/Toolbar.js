import React from 'react';
import { Button, Tooltip } from 'antd';
import styles from './Toolbar.module.css';

const Toolbar = ({ tools }) => (
  <div className={styles.Toolbar}>
    {tools.map(({ description, disabled, onClick, url }, index) => (
      <Tooltip
        key={index}
        placement='left'
        title={description}
      >
        <Button
          className={styles.ToolbarBtn}
          disabled={disabled}
          shape='circle'
          onClick={onClick}
        >
          <img
            alt='toolbar-icon'
            className={styles.ToolbarIcon}
            src={url}
          />
        </Button>
      </Tooltip>
    ))}
  </div>
)

export default Toolbar;