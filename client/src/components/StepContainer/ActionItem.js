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
    {props.type === 'CREATE' || (props.type === 'VIEW' && props.isModifying)
      ? (
        <div className={styles.ActionBtns}>
          <Button
            className={styles.ActionAddBtn}
            ghost
            icon='plus'
            shape='circle'
            size='small'
            type='primary'
            onClick={() => props.onTaskActionAdd(props.stepSequence, props.taskSequence, props.actionSequence)}
          />
          <Button
            ghost
            icon='minus'
            shape='circle'
            size='small'
            type='danger'
            onClick={() => props.onTaskActionDelete(props.stepSequence, props.taskSequence, props.actionIndex)}
          />
        </div>
      )
      : null}
  </div>
);

export default ActionItem;