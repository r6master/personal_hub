import React from 'react';
import { SortableContainer } from 'react-sortable-hoc';
import { Collapse, Icon } from 'antd';
import StepItem from './StepItem';
import styles from './JobView.module.css';

const StepList = SortableContainer(({ getFieldDecorator, isModifying, steps, onStepAdd, onStepDelete, onTaskAdd, onTaskDelete, onStepInputChange, onTaskInputChange }) => (
  <Collapse
    className={styles.Collapse}
    defaultActiveKey={['1']}
    expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
  >
    {steps.map(({ sequence, title, description, tasks }, index) => (
      <StepItem
        description={description}
        getFieldDecorator={getFieldDecorator}
        index={index}
        isModifying={isModifying}
        key={sequence}
        sequence={index}
        steps={steps}
        tasks={tasks}
        title={title}
        value={sequence}
        onStepAdd={() => onStepAdd(index)}
        onStepDelete={() => onStepDelete(index)}
        onTaskAdd={onTaskAdd}
        onTaskDelete={onTaskDelete}
        onStepInputChange={onStepInputChange}
        onTaskInputChange={onTaskInputChange}
      />
    ))}
  </Collapse>
));

export default StepList;