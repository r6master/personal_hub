import React from 'react';
import { Button } from 'antd';
import styles from './Toolbar.module.css';

const Toolbar = ({ tools }) => (
  <div className={styles.Toolbar}>
    {tools.map(({ disabled, icon, onClick, type }) => (
      <Button
        className={styles.ToolbarBtn}
        disabled={disabled}
        icon={icon}
        shape='circle'
        size='small'
        type={type}
        onClick={onClick}
      />
    ))}
  </div>
)

export default Toolbar;