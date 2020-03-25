import React from 'react';
import { SortableContainer } from 'react-sortable-hoc';
import { Collapse, Icon } from 'antd';
import StepItem from './StepItem';
import styles from './JobCreate.module.css';

const StepList = SortableContainer(({ getFieldDecorator, items, onStepAdd, onStepDelete, onTaskAdd, onTaskDelete }) => (
  <Collapse
    className={styles.Collapse}
    defaultActiveKey={['1']}
    expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
  >
    {items.map(({ sequence, tasks }, index) => (
      <StepItem
        key={`step-${sequence}`}
        index={index}
        value={sequence}
        sequence={index}
        tasks={tasks}
        getFieldDecorator={getFieldDecorator}
        onStepAdd={() => onStepAdd(index)}
        onStepDelete={() => onStepDelete(index)}
        onTaskAdd={() => onTaskAdd(sequence)}
        onTaskDelete={() => onTaskDelete(sequence)}
      />
    ))}
  </Collapse>
));

export default StepList;