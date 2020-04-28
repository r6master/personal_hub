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
    {props.steps.map(({ attach, attachPreviews, description, expected_time, new_attach, newAttachPreviews, sequence, tasks, title }, i) => (
      <StepItem
        {...props}
        attach={attach}
        attachPreviews={attachPreviews}
        description={description}
        expectedTime={expected_time}
        index={i}
        key={sequence}
        newAttach={new_attach}
        newAttachPreviews={newAttachPreviews}
        stepSequence={sequence}
        tasks={tasks}
        title={title}
        onStepAdd={() => props.onStepAdd(i)}
        onStepDelete={() => props.onStepDelete(i)}
      />
    ))}
  </Collapse>
));

export default StepContainer;