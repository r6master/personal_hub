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
    {props.steps.map(({ attach, description, expected_time, new_attach, sequence, tasks, title }, index) => (
      <StepItem
        activeTaskKey={props.activeTaskKey}
        attach={attach}
        description={description}
        expectedTime={expected_time}
        getFieldDecorator={props.getFieldDecorator}
        index={index}
        isModifying={props.isModifying}
        key={sequence}
        newAttach={new_attach}
        sequence={index}
        steps={props.steps}
        tasks={tasks}
        title={title}
        type={props.type}
        value={sequence}
        onStepAdd={() => props.onStepAdd(index)}
        onStepDelete={() => props.onStepDelete(index)}
        onStepAttachChange={props.onStepAttachChange}
        onStepInputChange={props.onStepInputChange}
        onActiveTaskKeyChange={props.onActiveTaskKeyChange}
        onTaskAttachChange={props.onTaskAttachChange}
        onTaskAdd={props.onTaskAdd}
        onTaskDelete={props.onTaskDelete}
        onTaskInputChange={props.onTaskInputChange}
        onUploadStart={props.onUploadStart}
        onUploadEnd={props.onUploadEnd}
      />
    ))}
  </Collapse>
));

export default StepContainer;