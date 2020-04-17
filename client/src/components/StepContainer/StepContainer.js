import React from 'react';
import { SortableContainer } from 'react-sortable-hoc';
import { Collapse, Icon } from 'antd';
import StepItem from './StepItem';
import styles from './StepContainer.module.css';

const StepContainer = SortableContainer(props => (
  <Collapse
    activeKey={props.activeStepKey}
    className={styles.Collapse}
    expandIcon={({ isActive }) => <Icon type='caret-right' rotate={isActive ? 90 : 0} />}
    onChange={props.onActiveStepKeyChange}
  >
    {props.steps.map(({ attach, description, expected_time, new_attach, sequence, tasks, title }, i) => (
      <StepItem
        activeTaskKey={props.activeTaskKey}
        attach={attach}
        description={description}
        expectedTime={expected_time}
        index={i}
        isModifying={props.isModifying}
        key={sequence}
        newAttach={new_attach}
        steps={props.steps}
        stepSequence={sequence}
        tasks={tasks}
        title={title}
        type={props.type}
        onStepAdd={() => props.onStepAdd(i)}
        onStepDelete={() => props.onStepDelete(i)}
        onStepAttachChange={props.onStepAttachChange}
        onStepInputChange={props.onStepInputChange}
        onActiveTaskKeyChange={props.onActiveTaskKeyChange}
        onTaskAttachChange={props.onTaskAttachChange}
        onTaskAdd={props.onTaskAdd}
        onTaskDelete={props.onTaskDelete}
        onTaskActionAdd={props.onTaskActionAdd}
        onTaskActionDelete={props.onTaskActionDelete}
        onTaskActionInputChange={props.onTaskActionInputChange}
        onTaskInputChange={props.onTaskInputChange}
        onUploadStart={props.onUploadStart}
        onUploadEnd={props.onUploadEnd}
      />
    ))}
  </Collapse>
));

export default StepContainer;