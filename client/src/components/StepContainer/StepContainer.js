import React, { Component } from 'react';
import { connect } from 'react-redux';
import { SortableContainer } from 'react-sortable-hoc';
import { Col, Row } from 'antd';
import StepDetail from './StepDetail';
import StepListItem from './StepListItem';
import { selectStep, selectTask, selectToolbar } from '../../actions';
import styles from './StepContainer.module.css';

class StepContainer extends Component {
  componentDidMount() {
    if (this.props.guide.data.steps.length > 0) {
      this.props.selectStep(1, 0);
      this.props.selectTask(1, '', '');
      this.props.selectToolbar('list-step-1');
    }
  }

  render() {
    const { data } = this.props.guide;
    console.log(data)
    return (
      <Row className={styles.StepContainer} gutter={80}>
        <Col xs={24} sm={24} md={24} lg={10} xl={10}>
          {data.steps.length > 0 && (
            <div className={styles.StepListContainer}>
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
        <Col className={styles.StepDetailCol} xs={24} sm={24} md={24} lg={13} xl={13}>
          <div className={styles.StepDetailContainer}>
            {data.steps
              .filter(({ sequence }) => sequence === this.props.selected_step.sequence)
              .map(({ attaches, attaches_from_server, description, expected_time, guide_attaches, has_attachments, has_expected_time, new_attaches, sequence, tasks, title }, index) => (
                <StepDetail
                  attaches={attaches}
                  attachesFromServer={attaches_from_server}
                  description={description}
                  expectedTime={expected_time}
                  guideAttaches={guide_attaches}
                  hasAttachments={has_attachments}
                  hasExpectedTime={has_expected_time}
                  isModifying={this.props.isModifying}
                  key={sequence}
                  mode={this.props.mode}
                  newAttaches={new_attaches}
                  stepIndex={index}
                  stepSequence={sequence}
                  tasks={tasks}
                  title={title}
                />
              ))}
          </div>
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ guide, selected_step, selected_toolbar }) {
  return {
    guide,
    selected_step,
    selected_toolbar
  };
};

export default connect(mapStateToProps, { selectStep, selectTask, selectToolbar })(SortableContainer(StepContainer));