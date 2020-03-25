import React from 'react';
import { SortableContainer } from 'react-sortable-hoc';
import { Collapse, Icon } from 'antd';
import StepItem from './StepItem';
import styles from './JobCreate.module.css';

const StepList = SortableContainer(({ getFieldDecorator, items, onStepAdd, onStepDelete, onTaskAdd, onTaskDelete, onStepInputChange, onTaskInputChange }) => (
  <Collapse
    className={styles.Collapse}
    defaultActiveKey={['1']}
    expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
  >
    {items.map(({ sequence, title, description, tasks }, index) => (
      <StepItem
        key={sequence}
        index={index}
        value={sequence}
        sequence={index}
        title={title}
        description={description}
        tasks={tasks}
        getFieldDecorator={getFieldDecorator}
        onStepAdd={() => onStepAdd(index)}
        onStepDelete={() => onStepDelete(index)}
        onTaskAdd={() => onTaskAdd(sequence)}
        onTaskDelete={() => onTaskDelete(sequence)}
        onStepInputChange={onStepInputChange}
        onTaskInputChange={onTaskInputChange}
      />
    ))}
  </Collapse>
));

export default StepList;