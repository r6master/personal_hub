import React from 'react';
import { SortableContainer } from 'react-sortable-hoc';
import { Collapse, Icon } from 'antd';
import StepItem from './StepItem';
import TaskItem from './TaskItem';
import styles from './StepContainer.module.css';

const StepContainer = SortableContainer(({ getFieldDecorator, isModifying, steps, type, onStepAdd, onStepDelete, onTaskAdd, onTaskDelete, onStepInputChange, onTaskInputChange }) => (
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
        type={type}
        value={sequence}
        onStepAdd={() => onStepAdd(index)}
        onStepDelete={() => onStepDelete(index)}
        onStepInputChange={onStepInputChange}
        onTaskAdd={onTaskAdd}
      >
        <TaskItem
          isModifying={isModifying}
          tasks={tasks}
          onTaskAdd={onTaskAdd}
          onTaskDelete={onTaskDelete}
          onTaskInputChange={onTaskInputChange}
          type={type}
          value={sequence}
        />
      </StepItem>
    ))}
  </Collapse>
));

export default StepContainer;