import React from 'react';
import { Button, Tooltip } from 'antd';
import styles from './Toolbar.module.css';

const Toolbar = ({ tools }) => (
  <div className={styles.Toolbar}>
    {tools.map(({ description, disabled, icon, onClick, type }, index) => (
      <Tooltip
        key={index}
        placement='left'
        title={description}
      >
        <Button
          className={styles.ToolbarBtn}
          disabled={disabled}
          icon={icon}
          shape='circle'
          size='small'
          type={type}
          onClick={onClick}
        />
      </Tooltip>
    ))}
  </div>
)

export default Toolbar;