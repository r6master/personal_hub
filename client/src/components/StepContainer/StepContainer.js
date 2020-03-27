import React from 'react';
import { SortableContainer } from 'react-sortable-hoc';
import { Collapse, Icon } from 'antd';
import StepItem from './StepItem';
import TaskItems from './TaskItems';
import styles from './StepContainer.module.css';

const StepContainer = SortableContainer(props => (
  <Collapse
    activeKey={props.activeStepKey}
    className={styles.Collapse}
    expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
    onChange={props.onActiveStepKeyChange}
  >
    {props.steps.map(({ sequence, title, description, tasks }, index) => (
      <StepItem
        description={description}
        getFieldDecorator={props.getFieldDecorator}
        index={index}
        isModifying={props.isModifying}
        key={sequence}
        sequence={index}
        steps={props.steps}
        tasks={tasks}
        title={title}
        type={props.type}
        value={sequence}
        onStepAdd={() => props.onStepAdd(index)}
        onStepDelete={() => props.onStepDelete(index)}
        onStepInputChange={props.onStepInputChange}
        onTaskAdd={props.onTaskAdd}
      >
        <TaskItems
          activeTaskKey={props.activeTaskKey}
          isModifying={props.isModifying}
          tasks={tasks}
          onActiveTaskKeyChange={props.onActiveTaskKeyChange}
          onTaskAdd={props.onTaskAdd}
          onTaskDelete={props.onTaskDelete}
          onTaskInputChange={props.onTaskInputChange}
          type={props.type}
          value={sequence}
        />
      </StepItem>
    ))}
  </Collapse>
));

export default StepContainer;