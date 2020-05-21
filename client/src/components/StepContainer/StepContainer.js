import React, { Component } from 'react';
import { connect } from 'react-redux';
import { SortableContainer } from 'react-sortable-hoc';
import { Button, Card, Col, Row } from 'antd';
import StepDetail from './StepDetail';
import StepList from './StepList';
import Toolbar from './Toolbar';
import { addStep, setActiveStepKey, collapseAllPanels, expandAllPanels, selectStep, selectToolbar } from '../../actions';
import styles from './StepContainer.module.css';

class StepContainer extends Component {
  render() {
    const { data } = this.props.job;

    return (
      <Row gutter={24}>
        <Col xs={24} sm={24} md={24} lg={8} xl={8}>
          {data.steps.length > 0 && (
            <Card>
              {data.steps.map(({ expected_time, sequence, tasks, title }, index) => (
                <StepList
                  expectedTime={expected_time}
                  index={index}
                  isModifying={this.props.isModifying}
                  key={sequence}
                  stepIndex={index}
                  stepSequence={sequence}
                  tasks={tasks}
                  title={title}
                  type={this.props.type}
                />
              ))}
            </Card>
          )}
        </Col>
        <Col xs={24} sm={24} md={24} lg={2} xl={2}>
          {(this.props.selected_toolbar === 'list-step' || this.props.selected_toolbar === 'list-task') && this.props.selected_step.sequence && <Toolbar />}
        </Col>
        <Col xs={24} sm={24} md={24} lg={12} xl={12}>
          {data.steps.length === 0 && (
            <Button
              icon='plus'
              onClick={() => {
                this.props.addStep(-1);
                this.props.selectStep(1, 0);
                this.props.selectToolbar('list-step');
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
                    newAttach={newAttach}
                    stepIndex={i}
                    stepSequence={sequence}
                    tasks={tasks}
                    title={title}
                    type={this.props.type}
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