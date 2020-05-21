import React, { Component } from 'react';
import { connect } from 'react-redux';
import { SortableContainer } from 'react-sortable-hoc';
import { Button, Col, Row } from 'antd';
import StepDetail from './StepDetail';
import StepListItem from './StepListItem';
import { addStep, setActiveStepKey, collapseAllPanels, expandAllPanels, selectStep, selectToolbar } from '../../actions';
import styles from './StepContainer.module.css';

class StepContainer extends Component {
  render() {
    const { data } = this.props.job;

    return (
      <Row gutter={80}>
        <Col xs={24} sm={24} md={24} lg={8} xl={8}>
          {data.steps.length > 0 && (
            <div>
              {data.steps.map(({ expected_time, sequence, tasks, title }, index) => (
                <StepListItem
                  expectedTime={expected_time}
                  index={index}
                  isModifying={this.props.isModifying}
                  key={sequence}
                  mode={this.props.mode}
                  stepIndex={index}
                  stepSequence={sequence}
                  tasks={tasks}
                  title={title}
                />
              ))}
            </div>
          )}
        </Col>
        <Col xs={24} sm={24} md={24} lg={12} xl={12}>
          {data.steps.length === 0 && (
            <Button
              icon='plus'
              onClick={() => {
                this.props.addStep(-1);
                this.props.selectStep(1, 0);
                this.props.selectToolbar('list-step-1');
              }}
            >
              Add Step
            </Button>
          )}
          {data.steps.length > 0 && (
            <div className={styles.Collapse}>
              {data.steps
                .filter(({ sequence }) => sequence === this.props.selected_step.sequence)
                .map(({ attach, description, expected_time, hasAttachments, hasExpectedTime, newAttach, sequence, tasks, title }, i) => (
                  <StepDetail
                    attach={attach}
                    description={description}
                    expectedTime={expected_time}
                    hasAttachments={hasAttachments}
                    hasExpectedTime={hasExpectedTime}
                    index={i}
                    isModifying={this.props.isModifying}
                    key={sequence}
                    mode={this.props.mode}
                    newAttach={newAttach}
                    stepIndex={i}
                    stepSequence={sequence}
                    tasks={tasks}
                    title={title}
                  />
                ))}
            </div>
          )}
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ active_panel, job, selected_step, selected_toolbar }) {
  return {
    active_panel,
    job,
    selected_step,
    selected_toolbar
  };
};

export default connect(mapStateToProps, { addStep, setActiveStepKey, collapseAllPanels, expandAllPanels, selectStep, selectToolbar })(SortableContainer(StepContainer));