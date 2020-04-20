import React from 'react';
import { Button, Input } from 'antd';
import styles from './StepContainer.module.css';

const ActionItem = props => (
  <div className={`${styles.ActionContainer} ${styles.FadeIn}`}>
    <Input
      className={styles.ActionInput}
      disabled={props.type === 'VIEW' && !props.isModifying}
      value={props.title}
      onChange={e => props.onTaskActionInputChange(e.target.value, props.actionSequence, props.taskSequence, props.stepSequence)}
    />
    <Button
      ghost
      disabled={props.type === 'VIEW' && !props.isModifying}
      icon='plus'
      shape='circle'
      size='small'
      type='primary'
      onClick={() => props.onTaskActionAdd(props.stepSequence, props.taskSequence, props.actionSequence)}
    />
    <Button
      ghost
      disabled={props.type === 'VIEW' && !props.isModifying}
      icon='minus'
      shape='circle'
      size='small'
      type='danger'
      onClick={() => props.onTaskActionDelete(props.stepSequence, props.taskSequence, props.actionIndex)}
    />
  </div>
);

export default ActionItem;