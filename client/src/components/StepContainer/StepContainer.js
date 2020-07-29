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
    if (this.props.steps.length > 0) {
      this.props.selectStep(1, 0);
      this.props.selectTask(1, '', '');
      this.props.selectToolbar('list-step-1');
    }
  }

  render() {
    return (
      <Row className={styles.StepContainer} gutter={80}>
        <Col xs={24} sm={24} md={24} lg={10} xl={10}>
          <div className={styles.StepListContainer}>
            {this.props.steps.map(({ expected_time, sequence, tasks, title }, index) => (
              <StepListItem
                expectedTime={expected_time}
                index={index}
                key={sequence}
                length={this.props.steps.length}
                stepIndex={index}
                stepSequence={sequence}
                tasks={tasks}
                title={title}
              />
            ))}
          </div>
        </Col>
        <Col className={styles.StepDetailCol} xs={24} sm={24} md={24} lg={13} xl={13}>
          <div className={styles.StepDetailContainer}>
            <StepDetail isReport={this.props.isReport} />
          </div>
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ guide }) {
  return {
    steps: guide.data.steps
  };
};

export default connect(mapStateToProps, { selectStep, selectTask, selectToolbar })(SortableContainer(StepContainer));