import React, { Component } from 'react';
import { connect } from 'react-redux';
import { SortableContainer } from 'react-sortable-hoc';
import { isEqual } from 'lodash';
import { Collapse } from 'antd';
import StepItem from './StepItem';
import { setActiveStepKey, collapseAllPanels, expandAllPanels } from '../../actions';
import styles from './StepContainer.module.css';

class StepContainer extends Component {
  shouldComponentUpdate(nextProps) {
    const { steps, ...jobData } = this.props.job.data;
    const { steps: nextSteps, ...nextJobData } = nextProps.job.data;
    if (this.props.job.is_modifying_steps !== nextProps.job.is_modifying_steps) return true;
    return isEqual(jobData, nextJobData);
  }

  render() {
    const { data } = this.props.job;

    return (
      <Collapse
        activeKey={this.props.active_panel.steps}
        className={styles.Collapse}
        onChange={this.props.setActiveStepKey}
      >
        {data.steps && data.steps.map(({ attach, description, expected_time, newAttach, sequence, tasks, title }, i) => (
          <StepItem
            attach={attach}
            description={description}
            expectedTime={expected_time}
            index={i}
            isModifying={this.props.isModifying}
            key={sequence}
            newAttach={newAttach}
            stepIndex={i}
            stepSequence={sequence}
            tasks={tasks}
            title={title}
            type={this.props.type}
          />
        ))}
      </Collapse>
    );
  }
}

function mapStateToProps({ active_panel, job }) {
  return {
    active_panel,
    job
  };
};

export default connect(mapStateToProps, { setActiveStepKey, collapseAllPanels, expandAllPanels })(SortableContainer(StepContainer));