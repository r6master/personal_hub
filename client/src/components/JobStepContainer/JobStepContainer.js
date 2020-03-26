import React from 'react';
import { SortableContainer } from 'react-sortable-hoc';
import { Collapse, Icon } from 'antd';
import JobStepItem from './JobStepItem';
import styles from './JobStepContainer.module.css';

const JobStepContainer = SortableContainer(({ getFieldDecorator, isModifying, steps, type, onStepAdd, onStepDelete, onTaskAdd, onTaskDelete, onStepInputChange, onTaskInputChange }) => (
  <Collapse
    className={styles.Collapse}
    defaultActiveKey={['1']}
    expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
  >
    {steps.map(({ sequence, title, description, tasks }, index) => (
      <JobStepItem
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
        onTaskAdd={onTaskAdd}
        onTaskDelete={onTaskDelete}
        onStepInputChange={onStepInputChange}
        onTaskInputChange={onTaskInputChange}
      />
    ))}
  </Collapse>
));

export default JobStepContainer;