import React, { Component } from 'react';
import { connect } from 'react-redux';
import { SortableContainer } from 'react-sortable-hoc';
import { Button, Collapse } from 'antd';
import StepItem from './StepItem';
import { setActiveStepKey, collapseAllPanels, expandAllPanels } from '../../actions';
import styles from './StepContainer.module.css';

class StepContainer extends Component {
  render() {
    return (
      <>
        <div className={styles.PanelButtonContainer}>
          <Button
            className={styles.ExpandAllBtn}
            icon='plus'
            size='small'
            onClick={() => this.props.expandAllPanels({
              steps: this.props.steps.data.map(({ sequence }) => sequence),
              tasks: Array.from(new Set(this.props.steps.data.map(({ tasks }) => tasks.map(({ sequence }) => sequence)).reduce((acc, curr) => acc.concat(curr), [])))
            })}
          >
            Expand All
          </Button>
          <Button
            icon='minus'
            size='small'
            onClick={this.props.collapseAllPanels}
          >
            Collapse All
          </Button>
        </div>
        <Collapse
          activeKey={this.props.active_panel.steps}
          className={styles.Collapse}
          onChange={this.props.setActiveStepKey}
        >
          {this.props.steps.data.map(({ attach, description, expected_time, newAttach, sequence, tasks, title }, i) => (
            <StepItem
              // {...this.props}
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
            // onStepAdd={() => this.props.onStepAdd(i)}
            // onStepDelete={() => this.props.onStepDelete(i)}
            />
          ))}
        </Collapse>
      </>
    );
  }
}

function mapStateToProps({ active_panel, steps }) {
  return {
    active_panel,
    steps
  };
};

export default connect(mapStateToProps, { setActiveStepKey, collapseAllPanels, expandAllPanels })(SortableContainer(StepContainer));